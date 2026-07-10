import { useEffect, useState } from "react";
import api from "../../services/axios";
import CategoryCard from "./categoryCard";

export default function CategorySection() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false); // FIX: added error state so a failed
  // request doesn't silently render an empty "No Categories Found" as if it
  // were a legitimate empty response

  useEffect(() => {
    fetchCategories();
  }, []);

  async function fetchCategories() {
    try {
      const res = await api.get("/category");
      // FIX: guard against res.data.data being undefined/non-array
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
      {loading ? (
        <div className="flex gap-6 overflow-x-auto">
          {[...Array(9)].map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-2 shrink-0">
              <div className="w-16 h-16 rounded-full bg-gray-200 animate-pulse" />
              <div className="w-14 h-3 rounded bg-gray-200 animate-pulse" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-10 text-gray-500">
          Something went wrong while loading categories.
        </div>
      ) : categories.length === 0 ? (
        <div className="text-center py-10 text-gray-500">
          No Categories Found
        </div>
      ) : (
        <div className="flex gap-6 md:gap-10 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map((category) => (
            <CategoryCard key={category._id} category={category} />
          ))}
        </div>
      )}
    </section>
  );
}
