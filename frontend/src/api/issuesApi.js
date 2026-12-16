import { delay, mockIssues } from "./client";
import { normalizeRoom } from "../utils/room";
import { getBuildings } from "./buildingsApi";
import { getUser } from "../utils/auth";

const issues = mockIssues;

// Give each user their own list of issues they have confirmed.
function getUserStorageKey() {
  const user = getUser();
  const identity = user?.id ?? user?.userName ?? "guest";

  return `campusfix_reported_issues_${identity}`;
}

// Read the current user's confirmed issue IDs.
function getReportedIssueIds() {
  try {
    const saved = sessionStorage.getItem(getUserStorageKey());
    const parsed = JSON.parse(saved || "[]");

    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

// Check whether the current user has already confirmed an issue.
function hasCurrentUserReported(issueId) {
  return getReportedIssueIds().includes(String(issueId));
}

// Add an issue to the current user's confirmed list.
function markIssueAsReported(issueId) {
  if (!getUser()) return;

  const reportedIds = new Set(getReportedIssueIds());
  reportedIds.add(String(issueId));

  sessionStorage.setItem(getUserStorageKey(), JSON.stringify([...reportedIds]));
}

// Return a copy with hasReported calculated for the current user.
function copyIssue(issue) {
  return {
    ...issue,
    hasReported: hasCurrentUserReported(issue.id),
  };
}

// Get all issues, optionally filtered by area type.
export async function getIssues({ areaType } = {}) {
  await delay(400);

  const filteredIssues = areaType
    ? issues.filter((issue) => issue.areaType === areaType)
    : issues;

  return filteredIssues.map(copyIssue);
}

// Get one issue by ID.
export async function getIssueById(id) {
  await delay(300);

  const issue = issues.find((item) => String(item.id) === String(id));

  if (!issue) {
    const error = new Error(`Issue not found: ${id}`);
    error.status = 404;
    throw error;
  }

  return copyIssue(issue);
}

// Confirm an issue.
export async function confirmIssue(id) {
  await delay(300);

  const issue = issues.find((item) => String(item.id) === String(id));

  if (!issue) {
    throw new Error(`Issue not found: ${id}`);
  }

  const alreadyReported = hasCurrentUserReported(issue.id);

  if (!alreadyReported) {
    issue.reportCount = Number(issue.reportCount ?? issue.reports ?? 0) + 1;

    issue.reports = issue.reportCount;

    markIssueAsReported(issue.id);
  }

  return {
    submissionOutcome: alreadyReported ? "ALREADY_REPORTED" : "INCREMENTED",

    message: alreadyReported
      ? "You've already confirmed this issue."
      : "Thanks for confirming this issue.",

    issue: copyIssue(issue),
  };
}

// Check for duplicate issues.
export async function checkDuplicates({ buildingId, room, issueType }) {
  const wanted = normalizeRoom(room);

  return mockIssues.filter(
    (issue) =>
      issue.buildingId === buildingId &&
      normalizeRoom(issue.room) === wanted &&
      issue.issueType === issueType &&
      (issue.status === "PENDING" || issue.status === "IN_PROGRESS"),
  );
}

const SLA_HOURS = {
  HIGH: 4,
  MEDIUM: 24,
  LOW: 72,
};

// Create a new issue.
export async function createIssue(payload) {
  const building = (await getBuildings()).find(
    (item) => item.id === payload.buildingId,
  );

  const now = new Date();

  const issue = {
    id: Date.now(),
    ...payload,
    room: normalizeRoom(payload.room),
    buildingName: building?.name ?? "Unknown",
    status: "PENDING",
    reportCount: 1,
    hasReported: false,
    validated: false,
    escalated: false,
    slaDueAt: new Date(
      now.getTime() + SLA_HOURS[payload.severity] * 3600000,
    ).toISOString(),
    statusNote: null,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  };

  mockIssues.unshift(issue);

  // The creator's initial report counts as their confirmation.
  markIssueAsReported(issue.id);

  return {
    submissionOutcome: "CREATED",
    message: "Report submitted!",
    issue: copyIssue(issue),
  };
}
