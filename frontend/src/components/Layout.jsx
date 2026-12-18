import { NavLink, Outlet, useLocation } from "react-router-dom";
import { Asterisk, LayoutGrid, Plus, User, Wrench } from "lucide-react";
import { useAuth } from "../context/AuthContext";

// One function builds the look of every tab in the bottom nav.
// accent = the lime "Report" button, active = the page you are on.
function tabClass({ active = false, accent = false }) {
  const base =
    "flex min-h-[44px] flex-1 items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap rounded-full px-2.5 sm:px-3 text-xs sm:text-sm font-semibold transition";
  if (accent) {
    return `${base} bg-accent text-ink ${active ? "ring-2 ring-ink/15" : ""}`;
  }
  return `${base} ${active ? "bg-chip text-ink" : "text-ink/80 hover:bg-chip"}`;
}

function Layout() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const isStaff = user?.role === "ADMIN" || user?.role === "STAFF";
  // On /staff/login AND /staff, the page is wider and the Staff tab is active.
  const onStaff = pathname.startsWith("/staff");
  // The Staff tab only shows for staff/admin while they are inside /staff.
  const showStaffTab = isStaff && onStaff;

  return (
    <div className="min-h-screen overflow-x-hidden bg-bg text-ink">
      {/* Centered column: phone = full width, laptop = readable column (wider on /staff) */}
      <div
        className={`mx-auto px-4 pb-28 ${onStaff ? "max-w-6xl" : "max-w-xl"}`}
      >
        <header className="flex items-center justify-between border-b border-line py-5">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#111827] text-white">
              <Asterisk size={22} aria-hidden="true" />
            </span>
            <span className="text-2xl font-bold tracking-tight">CampusFix</span>
          </div>
          <span className="text-xs font-semibold uppercase tracking-widest text-muted">
            Facilities Desk
          </span>
        </header>

        <main className="pt-6">
          {/* The current page (Feed, Report, ...) is shown here */}
          <Outlet />
        </main>
      </div>

      {/* Floating glass bottom nav, centered on phone and laptop */}
      {!["/login", "/register"].includes(pathname) && (
        <nav
          aria-label="Main"
          className="fixed bottom-4 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-full border border-white/60 bg-surface/80 p-2 shadow-lg backdrop-blur-md"
        >
          <div className="flex items-center gap-1 sm:gap-2">
            {/* "end" = Feed is active only on exactly "/" */}
            <NavLink
              to="/"
              end
              className={({ isActive }) => tabClass({ active: isActive })}
            >
              <LayoutGrid size={18} aria-hidden="true" />
              Feed
            </NavLink>

            <NavLink
              to="/report"
              className={({ isActive }) =>
                tabClass({ active: isActive, accent: true })
              }
            >
              <Plus size={18} aria-hidden="true" />
              Report
            </NavLink>

            <NavLink
              to="/me"
              className={tabClass({ active: pathname.startsWith("/me") })}
            >
              <User size={18} aria-hidden="true" />
              Me
            </NavLink>

            {/* Appears only after staff/admin opens the dashboard from the Me page */}
            {showStaffTab && (
              <NavLink to="/staff" className={tabClass({ active: onStaff })}>
                <Wrench size={18} aria-hidden="true" />
                Staff
              </NavLink>
            )}
          </div>
        </nav>
      )}
    </div>
  );
}

export default Layout;
