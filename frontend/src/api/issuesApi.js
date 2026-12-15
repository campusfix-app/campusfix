import { delay, mockIssues } from "./client";
import { normalizeRoom } from "../utils/room";
import { getBuildings } from "./buildingsApi";

const issues = mockIssues;
// The API returns an array of issues, optionally filtered by areaType
function copyIssue(issue) {
  return { ...issue };
}
// The API returns an array of issues, optionally filtered by areaType
export async function getIssues({ areaType } = {}) {
  await delay(400);

  const filteredIssues = areaType
    ? issues.filter((issue) => issue.areaType === areaType)
    : issues;

  return filteredIssues.map(copyIssue);
}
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
// confirm issue increments the reportCount
//  and returns the updated issue. If the user has
// already reported this issue, it does not increment the count and
//  returns a message indicating that.
export async function confirmIssue(id) {
  const issue = issues.find((item) => String(item.id) === String(id));

  if (!issue) {
    throw new Error(`Issue not found: ${id}`);
  }

  const alreadyReported = issue.hasReported;

  if (!alreadyReported) {
    issue.reportCount += 1;
    issue.reports = issue.reportCount;
    issue.hasReported = true;
  }

  return {
    submissionOutcome: alreadyReported ? "ALREADY_REPORTED" : "INCREMENTED",
    message: alreadyReported
      ? "You've already confirmed this issue."
      : "Thanks for confirming this issue.",
    issue: copyIssue(issue),
  };
}
// Check for duplicate issues
export async function checkDuplicates({ buildingId, room, issueType }) {
  const wanted = normalizeRoom(room);
  return mockIssues.filter(
    (i) =>
      i.buildingId === buildingId &&
      normalizeRoom(i.room) === wanted &&
      i.issueType === issueType &&
      (i.status === "PENDING" || i.status === "IN_PROGRESS"),
  );
}
const SLA_HOURS = { HIGH: 4, MEDIUM: 24, LOW: 72 };
//  createIssue adds a new issue to the mockIssues array
// and returns it. The new issue has status "PENDING", reportCount 1, and
// hasReported true. It also calculates slaDueAt based on the severity.
export async function createIssue(payload) {
  const building = (await getBuildings()).find(
    (b) => b.id === payload.buildingId,
  );
  const now = new Date();
  const issue = {
    id: Date.now(),
    ...payload,
    room: normalizeRoom(payload.room),
    buildingName: building?.name ?? "Unknown",
    status: "PENDING",
    reportCount: 1,
    hasReported: true,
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
  return { submissionOutcome: "CREATED", message: "Report submitted!", issue };
}
