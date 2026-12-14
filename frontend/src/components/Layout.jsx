import { NavLink, Outlet } from "react-router-dom";
// how can I use the Outlet component to render the child routes of the Layout component?
function Layout() {
  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#111827]">
      <div className="max-w-xl mx-auto px-4 pb-28">
        <header className="flex items-center justify-between py-4">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gray-800 rounded"></div>
            <h1 className="font-bold">CampusFix</h1>
          </div>
          <p className="text-xs uppercase text-muted">FACILITIES DESK</p>
        </header>

        <main>
          <Outlet />
        </main>
      </div>
      <footer className="fixed bottom-4 left-1/2 -translate-x-1/2">
        <div className="bg-white shadow-lg rounded-full py-2 px-4">
          <NavLink to="/" className="block text-center">
            Feed
          </NavLink>
          <NavLink to="/report" className="block text-center">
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
