import { delay, mockIssues } from "./client";
import { normalizeRoom } from "../utils/room";
import { apiRequest } from "./client";
// the mockIssues array will later replace by getIssues function that will fetch issues from the backend.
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
  const data = await apiRequest("/issue/all");
  return Array.isArray(data) ? data : (data?.content ?? []);
}

// Get one issue by ID.
export async function getIssueById(id) {
  return apiRequest(`/issue/${id}`);
}

// Confirm an issue.
export async function confirmIssue(id) {
  return apiRequest(`/issue/${id}/metoo`, { method: "POST" });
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
      buildingId: Number(buildingId),
      areaType,
      issueType,
      severity,
      room: normalizeRoom(room),
      description: descriptionWithTitle,
      photoUrl,
    }),
  });
}
// Search for issues by query, status, and/or building ID.
export async function searchIssues({ q, status, buildingId } = {}) {
  const params = new URLSearchParams();
  if (q?.trim()) params.set("q", q.trim());
  if (status) params.set("status", status);
  if (buildingId) params.set("buildingId", buildingId);
  const qs = params.toString();
  return apiRequest(`/issue/search/issues${qs ? `?${qs}` : ""}`);
}

export function getMyIssues() {
  return apiRequest("/issue/mine");
}

export function getConfirmedIssues() {
  return apiRequest("/issue/voted");
}
export function updateIssueAsAdmin(issueId, { status, severity, statusNote }) {
  return apiRequest(`/admin/issue/update/${issueId}`, {
    method: "PATCH",
    body: JSON.stringify({
      status,
      severity,
      statusNote,
    }),
  });
}
