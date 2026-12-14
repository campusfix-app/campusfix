import IssueCard from "../components/IssueCard";
function FeedPage() {
  return (
    <div className="FeedPage">
      <h1 className="text-3xl font-bold">Feed Page</h1>
      <IssueCard
        issue={{
          title: "Pothole on Main Street",
          description: "There's a large pothole on Main Street.",
          severity: "HIGH",
          status: "PENDING",
          escalated: true,
          reports: 5,
        }}
        hasReported={false}
      />
      <IssueCard
        issue={{
          title: "Broken Streetlight",
          description:
            "There's a broken streetlight on the corner of Main Street and Oak Avenue.",
          severity: "MEDIUM",
          status: "IN_PROGRESS",
          escalated: false,
          reports: 2,
        }}
        hasReported={false}
      />
      <IssueCard
        issue={{
          title: "Graffiti on Wall",
          description: "There's graffiti on the wall of the community center.",
          severity: "LOW",
          status: "RESOLVED",
          escalated: false,
          reports: 2,
        }}
        hasReported={false}
      />
    </div>
  );
}
export default FeedPage;
