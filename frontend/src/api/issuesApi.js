import { apiRequest } from "./client";
import { normalizeRoom } from "../utils/room";

// Get all issues.
export async function getIssues() {
  const data = await apiRequest("/issue/all");
  return Array.isArray(data) ? data : (data?.content ?? []);
}

// Get one issue by ID.
export async function getIssueById(id) {
  return apiRequest(`/issue/${id}`);
}

// "Me too" on an issue.
export async function confirmIssue(id) {
  return apiRequest(`/issue/${id}/metoo`, { method: "POST" });
}

// Check for open issues in the same building, room and type.
export async function checkDuplicates({ buildingId, room, issueType }) {
  const wanted = normalizeRoom(room);
  const all = await getIssues();

  return all.filter(
    (issue) =>
      issue.buildingId === buildingId &&
      normalizeRoom(issue.room) === wanted &&
      issue.issueType === issueType &&
      (issue.status === "PENDING" || issue.status === "IN_PROGRESS"),
  );
}

// Create a new issue.
export async function createIssue(payload) {
  const { buildingId, areaType, issueType, severity, room, photoUrl } = payload;

  return apiRequest("/issue/create", {
    method: "POST",
    body: JSON.stringify({
      buildingId: Number(buildingId),
      areaType,
      issueType,
      severity,
      room: normalizeRoom(room),
      title: payload.title.trim(),
      description: payload.description.trim(),
      photoUrl,
    }),
  });
}

// Search issues by query, status and/or building (server-side, currently unused).
export async function searchIssues({ q, status, buildingId } = {}) {
  const params = new URLSearchParams();
  if (q?.trim()) params.set("q", q.trim());
  if (status) params.set("status", status);
  if (buildingId) params.set("buildingId", buildingId);
  const qs = params.toString();
  return apiRequest(`/issue/search/issues${qs ? `?${qs}` : ""}`);
}

// Issues I created.
export function getMyIssues() {
  return apiRequest("/issue/mine");
}

// Issues I clicked "Me too" on.
export function getConfirmedIssues() {
  return apiRequest("/issue/voted");
}

// Staff/admin: update status, severity and note.
export function updateIssueAsAdmin(issueId, { status, severity, statusNote }) {
  return apiRequest(`/admin/issue/update/${issueId}`, {
    method: "PATCH",
    body: JSON.stringify({ status, severity, statusNote }),
  });
}

// Admin: list active issues with reporter details.
export function getAdminIssues() {
  return apiRequest("/admin/issue/all");
}

// Admin: get single active issue with reporter details.
export function getAdminIssueById(issueId) {
  return apiRequest(`/admin/issue/${issueId}`);
}

// Admin: list soft-deleted issues (read-only).
export function getDeletedIssues() {
  return apiRequest("/admin/issue/deleted");
}

// Admin: soft-delete an issue.
export function deleteIssueAsAdmin(issueId) {
  return apiRequest(`/admin/issue/${issueId}`, {
    method: "DELETE",
  });
}
