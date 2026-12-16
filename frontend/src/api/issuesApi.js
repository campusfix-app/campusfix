import { delay, mockIssues } from "./client";
import { normalizeRoom } from "../utils/room";
import { apiRequest } from "./client";

const issues = mockIssues;
const reportedIssueIds = new Set();

// Check whether the current user has already confirmed an issue.
function hasCurrentUserReported(issueId) {
  return reportedIssueIds.has(String(issueId));
}

// Add an issue to the current user's confirmed list.
function markIssueAsReported(issueId) {
  reportedIssueIds.add(String(issueId));
}

// Return a copy with hasReported calculated for the current user.
function copyIssue(issue) {
  return {
    ...issue,
    hasReported: hasCurrentUserReported(issue.id),
  };
}

// Get all issues, optionally filtered by area type.
export async function getIssues() {
  return apiRequest("/issue/all");
}

// Get one issue by ID.
export async function getIssueById(id) {
  return apiRequest(`/issue/${id}`);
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

// Create a new issue in the backend.
export async function createIssue(payload) {
  const {
    buildingId,
    areaType,
    issueType,
    severity,
    room,
    description,
    photoUrl,
  } = payload;
  const descriptionWithTitle = payload.title?.trim()
    ? `${payload.title.trim()}\n\n${description.trim()}`
    : description;

  return apiRequest("/issue/create", {
    method: "POST",
    body: JSON.stringify({
      buildingId,
      areaType,
      issueType,
      severity,
      room: normalizeRoom(room),
      description: descriptionWithTitle,
      photoUrl,
    }),
  });
}
