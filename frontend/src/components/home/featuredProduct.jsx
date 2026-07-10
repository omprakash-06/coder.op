import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/axios";
import ProductCard from "./productcard";

export default function FeaturedProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false); // FIX: same reasoning as CategorySection

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    try {
      const res = await api.get("/product/");
      // FIX: guard against res.data.data being undefined/non-array
      setProducts(Array.isArray(res.data?.data) ? res.data.data : []);
    } catch (error) {
      console.error(error);
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="max-w-7xl mx-auto px-4 py-14">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">
            Featured Products
          </h2>

          <p className="text-gray-500 mt-2">
            Discover our latest and trending products.
          </p>
        </div>

        <Link
          to="/products"
          className="text-indigo-600 font-medium hover:underline"
        >
          View All
        </Link>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              // FIX: "h-105" is not a valid default Tailwind class (no
              // spacing scale value at 105), so it rendered with no height.
              // Using an arbitrary value instead.
              className="h-105 rounded-2xl bg-gray-200 animate-pulse"
            />
          ))}
        </div>
      ) : error ? (
        <div className="py-16 text-center text-gray-500">
          Something went wrong while loading products.
        </div>
      ) : products.length === 0 ? (
        <div className="py-16 text-center text-gray-500">
          No Products Found
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
