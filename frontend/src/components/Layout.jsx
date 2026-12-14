import { NavLink, Outlet } from "react-router-dom";
import { Asterisk } from "lucide-react";
function Layout() {
  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#111827]">
      <div className="max-w-xl mx-auto px-4 pb-28">
        <header className="flex items-center justify-between py-4">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-[#1F2A44] rounded-lg flex items-center justify-center shrink-0">
              <Asterisk size={16} className="text-white" />
            </div>{" "}
            <h1 className="font-bold text-[#1E293B]">CampusFix</h1>
          </div>
          <p className="text-xs uppercase text-muted">FACILITIES DESK</p>
        </header>

        <main>
          <Outlet />
        </main>
      </div>
      <footer className="fixed bottom-4 left-1/2 -translate-x-1/2">
        <div className="flex flex-row items-center gap-2 bg-white rounded-full px-4 py-2 shadow-lg">
          <NavLink to="/" className="block text-center">
            Feed
          </NavLink>
          <NavLink
            to="/report"
            className="block text-center bg-lime-500 text-white rounded-full px-4 py-2 shadow-lg"
          >
            + Report
          </NavLink>
          <NavLink to="/staff/login" className="block text-center">
            Staff
          </NavLink>
        </div>
      </footer>
    </div>
  );
}
export default Layout;
