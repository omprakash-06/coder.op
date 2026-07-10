import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, X, Loader2 } from "lucide-react";
import api from "../../services/axios";
import ProductCard from "../../components/home/productcard";

const SORT_OPTIONS = [
  { value: "", label: "Relevance" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "newest", label: "Newest First" },
  { value: "rating", label: "Top Rated" },
];

const PAGE_SIZE = 12;

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false); // mobile filter drawer

  // pagination (Load More)
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  // read current filters straight from the URL — URL is the single
  // source of truth, so filters survive refresh / back-button / sharing
  const selectedCategories = searchParams.get("category")?.split(",").filter(Boolean) || [];
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const sort = searchParams.get("sort") || "";
  const search = searchParams.get("search") || "";

  // local input state for the price fields, so typing doesn't refetch on
  // every keystroke — only when "Apply" is pressed
  const [priceInputs, setPriceInputs] = useState({ min: minPrice, max: maxPrice });

  useEffect(() => {
    setPriceInputs({ min: minPrice, max: maxPrice });
  }, [minPrice, maxPrice]);

  // fetch categories once, for the filter sidebar
  useEffect(() => {
    api
      .get("/category")
      .then((res) => setCategories(Array.isArray(res.data?.data) ? res.data.data : []))
      .catch((err) => console.error(err));
  }, []);

  function buildParams(pageNum) {
    const params = { page: pageNum, limit: PAGE_SIZE };
    if (selectedCategories.length) params.category = selectedCategories.join(",");
    if (minPrice) params.minPrice = minPrice;
    if (maxPrice) params.maxPrice = maxPrice;
    if (sort) params.sort = sort;
    if (search) params.search = search;
    return params;
  }

  // fetch page 1 whenever the URL filters change
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(false);
    setPage(1);
    try {
      const res = await api.get("/product", { params: buildParams(1) });
      setProducts(Array.isArray(res.data?.data) ? res.data.data : []);
      setTotal(res.data?.pagination?.total ?? 0);
      setHasMore(!!res.data?.pagination?.hasMore);
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.toString()]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // appends the next page onto the existing list
  async function loadMore() {
    const nextPage = page + 1;
    setLoadingMore(true);
    try {
      const res = await api.get("/product", { params: buildParams(nextPage) });
      const nextProducts = Array.isArray(res.data?.data) ? res.data.data : [];
      setProducts((prev) => [...prev, ...nextProducts]);
      setHasMore(!!res.data?.pagination?.hasMore);
      setPage(nextPage);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingMore(false);
    }
  }

  function updateParams(updates) {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === undefined || value === "") {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    });
    setSearchParams(next);
  }

  function toggleCategory(id) {
    const next = selectedCategories.includes(id)
      ? selectedCategories.filter((c) => c !== id)
      : [...selectedCategories, id];
    updateParams({ category: next.join(",") });
  }

  function applyPriceFilter() {
    updateParams({ minPrice: priceInputs.min, maxPrice: priceInputs.max });
    setFiltersOpen(false);
  }

  function clearAllFilters() {
    setSearchParams({});
    setPriceInputs({ min: "", max: "" });
  }

  const hasActiveFilters =
    selectedCategories.length > 0 || minPrice || maxPrice || sort || search;

  return (
    <section className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {search ? `Results for "${search}"` : "All Products"}
          </h1>
          {!loading && (
            <p className="text-sm text-gray-500 mt-1">
              Showing {products.length} of {total} products
            </p>
          )}
        </div>

        <div className="flex items-center gap-3">
          <select
            value={sort}
            onChange={(e) => updateParams({ sort: e.target.value })}
            className="border rounded-lg text-sm px-3 py-2 outline-none"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="lg:hidden flex items-center gap-2 border rounded-lg px-3 py-2 text-sm text-gray-700"
          >
            <SlidersHorizontal size={16} />
            Filters
          </button>
        </div>
      </div>

      <div className="flex gap-8">
        {/* ===== Sidebar filters (desktop) ===== */}
        <aside className="hidden lg:block w-64 shrink-0">
          <FilterPanel
            categories={categories}
            selectedCategories={selectedCategories}
            toggleCategory={toggleCategory}
            priceInputs={priceInputs}
            setPriceInputs={setPriceInputs}
            applyPriceFilter={applyPriceFilter}
            hasActiveFilters={hasActiveFilters}
            clearAllFilters={clearAllFilters}
          />
        </aside>

        {/* ===== Mobile filter drawer ===== */}
        {filtersOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="absolute inset-0 bg-black/40"
              onClick={() => setFiltersOpen(false)}
            />
            <div className="absolute right-0 top-0 h-full w-80 max-w-[85vw] bg-white p-5 overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900">Filters</h2>
                <button type="button" onClick={() => setFiltersOpen(false)}>
                  <X size={20} />
                </button>
              </div>
              <FilterPanel
                categories={categories}
                selectedCategories={selectedCategories}
                toggleCategory={toggleCategory}
                priceInputs={priceInputs}
                setPriceInputs={setPriceInputs}
                applyPriceFilter={applyPriceFilter}
                hasActiveFilters={hasActiveFilters}
                clearAllFilters={clearAllFilters}
              />
            </div>
          </div>
        )}

        {/* ===== Product grid ===== */}
        <div className="flex-1">
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="h-105 rounded-2xl bg-gray-200 animate-pulse" />
              ))}
            </div>
          ) : error ? (
            <div className="py-20 text-center text-gray-500">
              Something went wrong while loading products.
            </div>
          ) : products.length === 0 ? (
            <div className="py-20 text-center text-gray-500">
              <p className="mb-3">No products match your filters.</p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-indigo-600 font-medium hover:underline"
                >
                  Clear all filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {hasMore && (
                <div className="flex justify-center mt-10">
                  <button
                    type="button"
                    onClick={loadMore}
                    disabled={loadingMore}
                    className="flex items-center gap-2 border border-gray-300 hover:bg-gray-50 disabled:opacity-60 text-sm font-medium text-gray-700 px-6 py-2.5 rounded-lg"
                  >
                    {loadingMore && <Loader2 size={16} className="animate-spin" />}
                    {loadingMore ? "Loading..." : "Load More"}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function FilterPanel({
  categories,
  selectedCategories,
  toggleCategory,
  priceInputs,
  setPriceInputs,
  applyPriceFilter,
  hasActiveFilters,
  clearAllFilters,
}) {
  return (
    <div className="space-y-6">
      {hasActiveFilters && (
        <button
          type="button"
          onClick={clearAllFilters}
          className="text-sm font-medium text-indigo-600 hover:underline"
        >
          Clear all filters
        </button>
      )}

      {/* Category filter */}
      <div>
        <h3 className="font-semibold text-gray-900 mb-3">Category</h3>
        {categories.length === 0 ? (
          <p className="text-sm text-gray-400">No categories</p>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {categories.map((category) => (
              <label
                key={category._id}
                className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(category._id)}
                  onChange={() => toggleCategory(category._id)}
                  className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                {category.name}
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Price filter */}
      <div>
        <h3 className="font-semibold text-gray-900 mb-3">Price Range</h3>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min"
            value={priceInputs.min}
            onChange={(e) => setPriceInputs((p) => ({ ...p, min: e.target.value }))}
            className="w-full border rounded-lg px-2 py-1.5 text-sm outline-none"
          />
          <span className="text-gray-400">-</span>
          <input
            type="number"
            min="0"
            placeholder="Max"
            value={priceInputs.max}
            onChange={(e) => setPriceInputs((p) => ({ ...p, max: e.target.value }))}
            className="w-full border rounded-lg px-2 py-1.5 text-sm outline-none"
          />
        </div>
        <button
          type="button"
          onClick={applyPriceFilter}
          className="mt-3 w-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium py-2 rounded-lg"
        >
          Apply
        </button>
      </div>
    </div>
  );
}