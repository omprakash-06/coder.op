import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Package, Plus, Pencil, Trash2, X, Loader2 } from "lucide-react";

const PAGE_SIZE = 12;
import api from "../../services/axios";

const emptyForm = {
  name: "", description: "", category: "", brand: "",
  price: "", discount: "", stock: "", size: "",
  thumbnail: null, images: [],
};

// size field ko normalize karta hai - single ya multiple level ki
// double/triple JSON-encoding ko handle karta hai
function normalizeSizeArray(rawSize) {
  let value = rawSize;

  // agar array hi nahi hai (jaise raw JSON string aa gaya), pehle parse karo
  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch {
      // JSON parse fail ho to comma-separated string maan lo
      value = value.split(",").map((s) => s.trim()).filter(Boolean);
    }
  }

  if (!Array.isArray(value)) return [];

  // jab tak single-element array mile jiska element khud JSON array jaisa
  // dikhe (double/triple encoding), unwrap karte raho
  while (
    value.length === 1 &&
    typeof value[0] === "string" &&
    value[0].trim().startsWith("[")
  ) {
    try {
      const parsed = JSON.parse(value[0]);
      if (!Array.isArray(parsed)) break;
      value = parsed;
    } catch {
      break; // parse fail hua to jo hai wahi use karo
    }
  }

  return value;
}

export default function SellerProductsPage() {
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, []);

  // Auto-open the create/edit modal when arriving here from the Dashboard's
  // "Add New Product" / "Edit" shortcuts, since those pass intent via
  // navigation state instead of a dedicated /new or /:id/edit route
  // (this page manages create/edit inline via a modal, not separate routes).
  useEffect(() => {
    if (!location.state) return;
    if (location.state.create) {
      openCreate();
    } else if (location.state.editId && products.length > 0) {
      const product = products.find((p) => p._id === location.state.editId);
      if (product) openEdit(product);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state, products]);

  async function fetchCategories() {
    try {
      const res = await api.get("/category");
      setCategories(Array.isArray(res.data?.data) ? res.data.data : []);
    } catch (err) {
      console.error(err);
    }
  }

  async function fetchProducts() {
    setLoading(true);
    try {
      const res = await api.get("/product/my-products", { params: { page: 1, limit: PAGE_SIZE } });
      setProducts(res.data?.data || []);
      setPage(1);
      setHasMore(!!res.data?.pagination?.hasMore);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function loadMore() {
    const nextPage = page + 1;
    setLoadingMore(true);
    try {
      const res = await api.get("/product/my-products", { params: { page: nextPage, limit: PAGE_SIZE } });
      const nextProducts = res.data?.data || [];
      setProducts((prev) => [...prev, ...nextProducts]);
      setHasMore(!!res.data?.pagination?.hasMore);
      setPage(nextPage);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingMore(false);
    }
  }

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setShowForm(true);
  }

  function openEdit(product) {
    const sizeArray = normalizeSizeArray(product.size || []);

    setEditingId(product._id);
    setForm({
      name: product.name || "",
      description: product.description || "",
      category: product.category?.name || "",
      brand: product.brand || "",
      price: product.price || "",
      discount: product.discount || "",
      stock: product.stock || "",
      size: sizeArray.join(", "),
      thumbnail: null,
      images: [],
    });
    setError("");
    setShowForm(true);
  }

  async function handleDelete(id) {
    if (!confirm("Delete this product?")) return;
    try {
      await api.delete(`/product/${id}`);
      setProducts((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      console.error(err);
    }
  }

  async function handleSave() {
    setError("");
    if (!form.name.trim() || !form.description.trim() || !form.category.trim() || !form.price) {
      setError("Name, description, category and price are required.");
      return;
    }

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("name", form.name.trim());
      formData.append("description", form.description.trim());
      formData.append("category", form.category.trim());
      formData.append("brand", form.brand.trim());
      formData.append("price", form.price);
      formData.append("discount", form.discount || 0);
      if (!editingId) formData.append("stock", form.stock || 0);
      formData.append(
        "size",
        JSON.stringify(form.size.split(",").map((s) => s.trim()).filter(Boolean))
      );
      if (form.thumbnail) formData.append("thumbnail", form.thumbnail);
      form.images.forEach((img) => formData.append("images", img));

      if (editingId) {
        await api.put(`/product/${editingId}`, formData);
      } else {
        await api.post("/product", formData);
      }

      setShowForm(false);
      fetchProducts();
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.message || "Failed to save product.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 size={24} className="animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Products</h1>
        <button
          onClick={openCreate}
          className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg"
        >
          <Plus size={16} />
          Add Product
        </button>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-20">
          <Package size={32} className="text-gray-300 mx-auto mb-3" />
          <p className="text-sm text-gray-500">No products yet. Add your first one.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((product) => (
            <div key={product._id} className="border rounded-xl overflow-hidden group">
              <div className="aspect-square bg-gray-50">
                {product.thumbnailImage && (
                  <img src={product.thumbnailImage} alt={product.name} className="w-full h-full object-cover" />
                )}
              </div>
              <div className="p-3">
                <p className="text-sm font-medium text-gray-900 truncate">{product.name}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-sm font-bold text-gray-900">₹{product.actualPrice}</span>
                  {product.discount > 0 && (
                    <span className="text-xs text-gray-400 line-through">₹{product.price}</span>
                  )}
                </div>
                <p className="text-xs text-gray-400 mt-1">Stock: {product.stock}</p>

                <div className="flex items-center gap-2 mt-3">
                  <button
                    onClick={() => openEdit(product)}
                    className="flex-1 flex items-center justify-center gap-1 text-xs font-medium border rounded-lg py-1.5 hover:bg-gray-50"
                  >
                    <Pencil size={12} /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(product._id)}
                    className="flex-1 flex items-center justify-center gap-1 text-xs font-medium border border-red-200 text-red-600 rounded-lg py-1.5 hover:bg-red-50"
                  >
                    <Trash2 size={12} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {hasMore && (
        <div className="flex justify-center mt-8">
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

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-semibold text-gray-900">{editingId ? "Edit Product" : "Add Product"}</h2>
              <button onClick={() => setShowForm(false)}>
                <X size={18} className="text-gray-400" />
              </button>
            </div>

            <div className="space-y-3">
              <Input label="Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
              <TextArea label="Description" value={form.description} onChange={(v) => setForm({ ...form, description: v })} />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 text-sm outline-none focus:border-indigo-500 bg-white"
                  >
                    <option value="">Select category</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <Input label="Brand" value={form.brand} onChange={(v) => setForm({ ...form, brand: v })} />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <Input label="Price" type="number" value={form.price} onChange={(v) => setForm({ ...form, price: v })} />
                <Input label="Discount %" type="number" value={form.discount} onChange={(v) => setForm({ ...form, discount: v })} />
                {!editingId && (
                  <Input label="Stock" type="number" value={form.stock} onChange={(v) => setForm({ ...form, stock: v })} />
                )}
              </div>
              <Input label="Sizes (comma separated)" value={form.size} onChange={(v) => setForm({ ...form, size: v })} placeholder="S, M, L, XL" />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Thumbnail</label>
                <input type="file" accept="image/*" onChange={(e) => setForm({ ...form, thumbnail: e.target.files[0] })} className="text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Images (up to 5)</label>
                <input
                  type="file" accept="image/*" multiple
                  onChange={(e) => setForm({ ...form, images: Array.from(e.target.files).slice(0, 5) })}
                  className="text-sm"
                />
              </div>

              {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}

              <button
                onClick={handleSave}
                disabled={saving}
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-medium py-2.5 rounded-lg mt-2"
              >
                {saving && <Loader2 size={16} className="animate-spin" />}
                {saving ? "Saving..." : editingId ? "Update Product" : "Create Product"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Input({ label, value, onChange, type = "text", placeholder }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border rounded-lg px-3 py-2 text-sm outline-none focus:border-indigo-500"
      />
    </div>
  );
}

function TextArea({ label, value, onChange }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={3}
        className="w-full border rounded-lg px-3 py-2 text-sm outline-none focus:border-indigo-500 resize-none"
      />
    </div>
  );
}