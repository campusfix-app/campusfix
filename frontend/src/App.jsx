import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import FeedPage from "./pages/FeedPage";
import ReportIssuePage from "./pages/ReportIssuePage";
import IssueDetailPage from "./pages/IssueDetailPage";
import StaffLoginPage from "./pages/StaffLoginPage";
import StaffDashboardPage from "./pages/StaffDashboardPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<FeedPage />} />
          <Route path="/report" element={<ReportIssuePage />} />
          <Route path="/issues/:id" element={<IssueDetailPage />} />
          <Route path="/staff/login" element={<StaffLoginPage />} />
          <Route path="/staff" element={<StaffDashboardPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
