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
  const isAdmin = user?.role === "ADMIN";
  const isStaff = user?.role === "ADMIN" || user?.role === "STAFF";
  // On /staff/login AND /staff, the page is wider and the Staff tab is active.
  const onStaff = pathname.startsWith("/staff");
  // The Staff tab only shows for staff/admin while they are inside /staff.
  const showStaffTab = isStaff && onStaff;

  const showNav = ![
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
  ].includes(pathname);

  return (
    <div className="min-h-screen overflow-x-clip bg-bg text-ink">
      {/* Sticky top header with glass blur on scroll */}
      <header className="sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 md:py-5">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#111827] text-white">
              <Asterisk size={22} aria-hidden="true" />
            </span>
            <div>
              <span className="text-xl font-bold tracking-tight sm:text-2xl">
                CampusFix
              </span>
              <span className="hidden text-[11px] font-semibold uppercase tracking-widest text-muted md:block">
                Facilities Desk
              </span>
            </div>
          </div>

          {/* Desktop top navigation */}
          {showNav && (
            <nav aria-label="Desktop" className="hidden items-center gap-2 md:flex">
              <NavLink
                to="/"
                end
                className={({ isActive }) => tabClass({ active: isActive })}
              >
                <LayoutGrid size={17} aria-hidden="true" />
                Feed
              </NavLink>
              {!isAdmin && (
                <NavLink
                  to="/report"
                  className={({ isActive }) =>
                    tabClass({ active: isActive, accent: true })
                  }
                >
                  <Plus size={17} aria-hidden="true" />
                  Report
                </NavLink>
              )}
              <NavLink
                to="/me"
                className={tabClass({ active: pathname.startsWith("/me") })}
              >
                <User size={17} aria-hidden="true" />
                Me
              </NavLink>
              {isStaff && (
                <NavLink to="/staff" className={tabClass({ active: onStaff })}>
                  <Wrench size={17} aria-hidden="true" />
                  Staff
                </NavLink>
              )}
            </nav>
          )}

          <span className="text-xs font-semibold uppercase tracking-widest text-muted md:hidden">
            Facilities Desk
          </span>
        </div>
      </header>

      {/* Responsive container: narrow on phones, wide on desktop */}
      <div className="mx-auto max-w-6xl px-4 pb-28 md:pb-12">
        <main className="pt-6">
          {/* The current page (Feed, Report, ...) is shown here */}
          <Outlet />
        </main>
      </div>

      {/* Mobile floating frosted-glass bottom nav */}
      {showNav && (
        <nav
          aria-label="Main"
          className="fixed bottom-4 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-full border border-white/80 bg-white/60 p-2 shadow-xl backdrop-blur-xl md:hidden"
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

            {!isAdmin && (
              <NavLink
                to="/report"
                className={({ isActive }) =>
                  tabClass({ active: isActive, accent: true })
                }
              >
                <Plus size={18} aria-hidden="true" />
                Report
              </NavLink>
            )}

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
