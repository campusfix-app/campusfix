import IssueCard from "../components/IssueCard";
function FeedPage() {
  return (
    <div className="FeedPage">
      <h1 className="text-3xl font-bold">Feed Page</h1>
      <IssueCard
        issue={{
          title: "Projector Not Working",
          description:
            "The projector in room B204 is not turning on. It was working fine yesterday, but today it won't power up.",
          room: "B204",
          buildingName: "Science Hall",
          severity: "HIGH",
          status: "PENDING",
          escalated: true,
          reports: 5,
        }}
        hasReported={false}
      />
      <IssueCard
        issue={{
          // make them campus issues with room and buildingName
          title: "Wifi Connectivity Issue",
          description:
            "There's a wifi connectivity issue in the library. The connection is unstable and keeps dropping.",
          room: "A101",
          buildingName: "Library",
          severity: "MEDIUM",
          status: "IN_PROGRESS",
          escalated: false,
          reports: 2,
        }}
        hasReported={false}
      />
      <IssueCard
        issue={{
          title: "Toilet Overflowing",
          description: "The toilet in the main building is overflowing.",
          room: "B365",
          buildingName: "Main Building",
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
