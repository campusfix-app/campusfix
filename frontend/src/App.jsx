import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import Layout from "./components/Layout";
import FeedPage from "./pages/FeedPage";
import ReportIssuePage from "./pages/ReportIssuePage";
import IssueDetailPage from "./pages/IssueDetailPage";
import StaffDashboardPage from "./pages/StaffDashboardPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ProtectedRoute from "./components/ProtectedRoute";
import MePage from "./pages/MePage";
import MyReportsPage from "./pages/MyReportsPage";
import HelpPage from "./pages/HelpPage";
import ContactPage from "./pages/ContactPage";
import AboutPage from "./pages/AboutPage";
import SettingsPage from "./pages/SettingsPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ChangePasswordPage from "./pages/ChangePasswordPage";
import LegalPage from "./components/LegalPage";
import { PRIVACY_CONTENT, TERMS_CONTENT } from "./data/legal";

function AnimatedRoutes() {
  const location = useLocation();
  /* <BrowserRouter>

</BrowserRouter>*/
  // I want to add the aboove code to the App.jsx file, but I want to make
  //  sure that the AuthProvider is wrapping the entire application
  //  so that the authentication context is available throughout the app.
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route element={<Layout />}>
          <Route path="/" element={<FeedPage />} />
          <Route path="/me" element={<MePage />} />
          <Route
            path="/me/reports"
            element={
              <ProtectedRoute>
                <MyReportsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/report"
            element={
              <ProtectedRoute disallowedRoles={["ADMIN"]}>
                <ReportIssuePage />
              </ProtectedRoute>
            }
          />{" "}
          <Route path="/issues/:id" element={<IssueDetailPage />} />
          <Route
            path="/staff"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <StaffDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route
            path="/change-password"
            element={
              <ProtectedRoute>
                <ChangePasswordPage />
              </ProtectedRoute>
            }
          />
          <Route path="/help" element={<HelpPage />} />
          <Route path="/help/about" element={<AboutPage />} />
          <Route path="/help/contact" element={<ContactPage />} />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <SettingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/help/privacy"
            element={<LegalPage content={PRIVACY_CONTENT} />}
          />
          <Route
            path="/help/terms"
            element={<LegalPage content={TERMS_CONTENT} />}
          />
        </Route>
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <AnimatedRoutes />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
