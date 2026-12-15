import { delay, mockIssues } from "./client";

const mockPage = {
  content: mockIssues.map((issue) => ({ ...issue })),
  page: 0,
  size: mockIssues.length,
  totalElements: mockIssues.length,
  totalPages: 1,
};

const issues = mockPage.content;

function copyIssue(issue) {
  return { ...issue };
}

export async function getIssues({ areaType } = {}) {
  await delay(400);

  const data = {
    ...mockPage,
    content: areaType
      ? issues.filter((issue) => issue.areaType === areaType)
      : issues,
  };

  return data.content.map(copyIssue);
}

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
