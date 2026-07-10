import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Package } from "lucide-react";
import api from "../../services/axios";

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCategories();
  }, []);

  async function fetchCategories() {
    try {
      const res = await api.get("/category");
      setCategories(Array.isArray(res.data?.data) ? res.data.data : []);
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">All Categories</h1>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
          {[...Array(12)].map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-2">
              <div className="w-20 h-20 rounded-full bg-gray-200 animate-pulse" />
              <div className="w-16 h-3 rounded bg-gray-200 animate-pulse" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="py-16 text-center text-gray-500">
          Something went wrong while loading categories.
        </div>
      ) : categories.length === 0 ? (
        <div className="py-16 text-center text-gray-500">
          No Categories Found
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
          {categories.map((category) => (
            <button
              key={category._id}
              type="button"
              onClick={() => navigate(`/products?category=${category._id}`)}
              className="flex flex-col items-center gap-2 group"
            >
              <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden transition group-hover:ring-2 group-hover:ring-indigo-500">
                {category.image ? (
                  <img
                    src={category.image}
                    alt={category.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Package className="text-gray-400" size={28} />
                )}
              </div>
              <span className="text-sm font-medium text-gray-700 text-center group-hover:text-indigo-600">
                {category.name}
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
