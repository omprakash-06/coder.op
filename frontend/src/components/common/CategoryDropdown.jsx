import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDown, Package } from "lucide-react";
import api from "../../services/axios";

/**
 * Dropdown that lists all categories. Selecting one navigates to
 * /products?category=<id> so the Products page can filter by it.
 *
 * Used in two places in the Navbar:
 *  - the "All Categories" pill inside the search bar
 *  - the standalone "Categories" button next to the logo
 */
export default function CategoryDropdown({
  label = "All Categories",
  className = "",
  // "pill": grey background + right border, meant to sit inside the search bar
  // "button": plain text button, meant to stand alone (e.g. next to the logo)
  variant = "pill",
}) {
  const [open, setOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function openDropdown() {
    setOpen((o) => !o);

    // fetch only once, on first open (avoids refetching every toggle)
    if (!loaded) {
      setLoading(true);
      try {
        const res = await api.get("/category");
        setCategories(Array.isArray(res.data?.data) ? res.data.data : []);
      } catch (err) {
        console.error(err);
        setCategories([]);
      } finally {
        setLoading(false);
        setLoaded(true);
      }
    }
  }

  function handleSelect(category) {
    setOpen(false);
    navigate(`/products?category=${category._id}`);
  }

  return (
    <div className={`relative ${className}`} ref={ref}>
      <button
        type="button"
        onClick={openDropdown}
        className={
          variant === "pill"
            // FIX: added rounded-l-lg so the pill's left corner matches the
            // search bar container now that the parent no longer clips via
            // overflow-hidden (that was hiding this dropdown panel entirely)
            ? "flex items-center gap-1 px-3 py-2.5 bg-gray-50 text-sm text-gray-600 border-r whitespace-nowrap hover:text-indigo-600 rounded-l-lg"
            : "flex items-center gap-1 text-gray-700 font-medium hover:text-indigo-600 whitespace-nowrap"
        }
      >
        {label}
        <ChevronDown size={14} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute left-0 mt-1 w-64 max-h-96 overflow-y-auto bg-white border rounded-xl shadow-lg z-50">
          {loading ? (
            <div className="p-4 space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-4 rounded bg-gray-200 animate-pulse" />
              ))}
            </div>
          ) : categories.length === 0 ? (
            <div className="p-4 text-sm text-gray-500 text-center">
              No categories found
            </div>
          ) : (
            <nav className="py-2">
              {categories.map((category) => (
                <button
                  key={category._id}
                  type="button"
                  onClick={() => handleSelect(category)}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-indigo-600 text-left"
                >
                  {category.image ? (
                    <img
                      src={category.image}
                      alt=""
                      className="w-6 h-6 rounded-full object-cover shrink-0"
                    />
                  ) : (
                    <Package size={16} className="text-gray-400 shrink-0" />
                  )}
                  <span className="truncate">{category.name}</span>
                </button>
              ))}
            </nav>
          )}
        </div>
      )}
    </div>
  );
}