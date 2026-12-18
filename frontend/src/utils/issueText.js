export function getIssueText(issue) {
  if (issue.title) return { title: issue.title, body: issue.description ?? "" };
  const [first, ...rest] = (issue.description ?? "").split("\n");
  return { title: first, body: rest.join("\n").trim() };
}
