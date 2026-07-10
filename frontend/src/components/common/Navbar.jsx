import { useState, useRef, useEffect } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  Search,
  ShoppingCart,
  Heart,
  User,
  ChevronDown,
  Home,
  Grid,
  Flame,
  PackageCheck,
  Award,
  Truck,
  Package,
  Clock,
  MapPin,
  Settings,
  LogOut,
  Phone,
  HelpCircle,
  Store, // FIX: added, used for the logo icon below
} from "lucide-react";
import { useAuth } from "../../context/authContext";
import { useCart } from "../../context/cartContext";
import CategoryDropdown from "./CategoryDropdown";

export default function Navbar() {
  const { user, isLoggedIn, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const dropdownRef = useRef(null);
  const categoryDropdownRef = useRef(null);

  function handleSearchSubmit(e) {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/products?search=${encodeURIComponent(q)}` : "/products");
  }

 
  const userRoles = user?.roles || [];
  const isSeller = userRoles.includes("seller");
  const { cartCount } = useCart();

  // close profile dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm">
      {/* ===== Main Navbar ===== */}
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 px-4 py-3">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-1.5 shrink-0">
          <Store className="text-indigo-600" size={28} strokeWidth={2.2} />
          <span className="text-2xl font-extrabold text-gray-900">
            coder<span className="text-indigo-600">.op</span>
          </span>
        </Link>

        {/* Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="hidden md:flex flex-1 max-w-2xl items-center border rounded-lg"
        >
          <CategoryDropdown ref={categoryDropdownRef} variant="pill" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => categoryDropdownRef.current?.show()}
            onClick={() => categoryDropdownRef.current?.show()}
            placeholder="Search for products, brands and more..."
            className="flex-1 px-3 py-2.5 text-sm outline-none"
          />
          <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-r-lg">
            <Search size={18} />
          </button>
        </form>

        {/* Right icons */}
        <div className="flex items-center gap-5 shrink-0">
          {/* Profile */}
          <div className="relative hidden md:block" ref={dropdownRef}>
            {isLoggedIn ? (
              <>
                <button
                  onClick={() => setProfileOpen((p) => !p)}
                  className="flex flex-col items-center text-gray-700 hover:text-indigo-600"
                >
                  <User size={20} />
                  <span className="text-xs mt-0.5">Profile</span>
                </button>

                {profileOpen  && (
                  <div className="absolute right-0 mt-3 w-64 bg-white border rounded-xl shadow-lg overflow-hidden">
                    <div className="flex items-center gap-3 p-4 border-b">
                      <div className="w-10 h-10 rounded-full bg-indigo-600 text-white font-semibold flex items-center justify-center">
                        {user?.name?.[0]?.toUpperCase() || "U"}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-gray-900 truncate">
                          {user?.name}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {user?.email}
                        </p>
                      </div>
                    </div>
                    <Link to="/profile" className="flex flex-col items-center text-gray-700 hover:text-indigo-600">
                      <span className="text-xl mt-0.5 text-black">View Profile</span>
                    </Link>
                    <button
                      onClick={() => {
                        logout();
                        setProfileOpen(false);
                      }}
                      className="flex items-center gap-2 w-full px-4 py-3 text-sm font-medium text-red-500 hover:bg-red-50 border-t"
                    >
                      <LogOut size={16} />
                      Logout
                    </button>
                  </div>
                )}
              </>
            ) : (
              <Link to="/login" className="flex flex-col items-center text-gray-700 hover:text-indigo-600">
                <User size={20} />
                <span className="text-xs mt-0.5">Login</span>
              </Link>
            )}
          </div>

          {/* Cart */}
          <Link to="/cart" className="flex flex-col items-center relative text-gray-700 hover:text-indigo-600">
            <ShoppingCart size={20} />
            <span className="hidden md:block text-xs mt-0.5">Cart</span>
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-indigo-600 text-white text-[10px] leading-none w-4 h-4 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Sell button */}
          {isSeller ? (
            <Link
              to="/seller/dashboard"
              className="hidden md:flex flex-col items-center bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg"
            >
              <span className="font-semibold text-sm">Dashboard</span>
              <span className="text-[10px] opacity-90">Seller Panel</span>
            </Link>
          ) : (
            <Link
              to={isLoggedIn ? "/seller/registration" : "/register"}
              className="hidden md:flex flex-col items-center bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg"
            >
              <span className="font-semibold text-sm">Sell</span>
              <span className="text-[10px] opacity-90">Become a Seller</span>
            </Link>
          )}

          {/* Mobile toggle */}
          <button className="md:hidden text-gray-700" onClick={() => setMobileOpen((o) => !o)}>
            {mobileOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* ===== Secondary Nav (desktop) ===== */}
      <div className="hidden md:block border-t">
        <div className="max-w-7xl mx-auto flex items-center gap-8 px-4">
          <SecondaryLink to="/" icon={<Home size={16} />} label="Home" />
          <SecondaryLink to="/categories" icon={<Grid size={16} />} label="Categories" />
          <SecondaryLink to="/top-brands" icon={<Award size={16} />} label="Top Brands" />
          <SecondaryLink to="/orders" icon={<Truck size={16} />} label="Track Order" />
        </div>
      </div>

      {/* ===== Mobile Menu ===== */}
      {mobileOpen && (
        <div className="md:hidden border-t bg-white px-4 py-4 space-y-1">
          <form
            onSubmit={(e) => {
              handleSearchSubmit(e);
              setMobileOpen(false);
            }}
            className="flex items-center border rounded-lg overflow-hidden mb-3"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="flex-1 px-3 py-2 text-sm outline-none"
            />
            <button type="submit" className="bg-indigo-600 text-white px-3 py-2">
              <Search size={16} />
            </button>
          </form>

          <MobileLink to="/" icon={<Home size={18} />} label="Home" onClick={() => setMobileOpen(false)} />
          <MobileLink to="/categories" icon={<Grid size={18} />} label="Categories" onClick={() => setMobileOpen(false)} />
          <MobileLink to="/top-brands" icon={<Award size={18} />} label="Top Brands" onClick={() => setMobileOpen(false)} />
          <MobileLink to="/orders" icon={<Truck size={18} />} label="Track Order" onClick={() => setMobileOpen(false)} />
          <MobileLink to="/cart" icon={<ShoppingCart size={18} />} label="Cart" onClick={() => setMobileOpen(false)} />

          {isLoggedIn ? (
            <>
              <MobileLink to="/orders" icon={<Package size={18} />} label="My Orders" onClick={() => setMobileOpen(false)} />
              {isSeller && (
                <MobileLink to="/seller/dashboard" icon={<Package size={18} />} label="Seller Dashboard" onClick={() => setMobileOpen(false)} />
              )}
              <button
                onClick={() => {
                  logout();
                  setMobileOpen(false);
                }}
                className="flex items-center gap-2 w-full px-2 py-2.5 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50"
              >
                <LogOut size={18} />
                Logout
              </button>
            </>
          ) : (
            <>
              <MobileLink to="/login" icon={<User size={18} />} label="Login" onClick={() => setMobileOpen(false)} />
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="block text-center px-2 py-2.5 rounded-lg text-sm font-medium bg-indigo-600 text-white"
              >
                Register
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}

/* ---------- helper subcomponents ---------- */

function SecondaryLink({ to, icon, label }) {
  return (
    <NavLink
      to={to}
      end
      className={({ isActive }) =>
        `flex items-center gap-1.5 py-3 text-sm font-medium border-b-2 transition-colors ${
          isActive
            ? "border-indigo-600 text-indigo-600"
            : "border-transparent text-gray-600 hover:text-indigo-600"
        }`
      }
    >
      {icon}
      {label}
    </NavLink>
  );
}

function DropdownLink({ to, icon, label, onClick }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
    >
      {icon}
      {label}
    </Link>
  );
}

function MobileLink({ to, icon, label, onClick }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        `flex items-center gap-2 px-2 py-2.5 rounded-lg text-sm font-medium ${
          isActive ? "bg-indigo-50 text-indigo-600" : "text-gray-700 hover:bg-gray-50"
        }`
      }
    >
      {icon}
      {label}
    </NavLink>
  );
}