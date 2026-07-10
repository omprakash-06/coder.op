import { Outlet, NavLink } from "react-router-dom";
import  {LayoutDashboard, Package, ShoppingCart, Wallet, BarChart3 } from "lucide-react";

const sellerLinks = [
  { to: "/seller/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/seller/products", label: "Products", icon: Package },
  { to: "/seller/orders", label: "Orders", icon: ShoppingCart },
  { to: "/seller/earnings", label: "Earnings", icon: Wallet },
  { to: "/seller/analytics", label: "Analytics", icon: BarChart3 },
];

export default function SellerLayout() {
  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-64 border-r bg-white flex flex-col">
        <div className="p-4 text-lg font-semibold border-b">Seller Panel</div>
        <nav className="flex-1 p-2 space-y-1">
          {sellerLinks.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${
                  isActive ? "bg-blue-50 text-blue-600 font-medium" : "text-gray-600 hover:bg-gray-100"
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col">
        <header className="h-14 border-b bg-white flex items-center justify-between px-6">
          <h1 className="font-medium">Seller Dashboard</h1>
          <div className="flex items-center gap-3">
            {/* notifications, profile dropdown */}
          </div>
        </header>
        <main className="flex-1 p-6 bg-gray-50 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
