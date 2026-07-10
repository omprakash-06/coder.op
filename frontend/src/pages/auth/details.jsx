import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  Star,
  Heart,
  ShoppingCart,
  Zap,
  Truck,
  RotateCcw,
  ShieldCheck,
  ChevronLeft,
} from "lucide-react";
import api from "../../services/axios";
import { getErrorMessage } from "../../utils/getErrorMessage";
import ProductCard from "../../components/home/productcard";
import { useCart } from "../../context/cartContext";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState(null);
  const [sizeError, setSizeError] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);
  const [cartMessage, setCartMessage] = useState("");

  const [related, setRelated] = useState([]);
  const [relatedLoading, setRelatedLoading] = useState(true);

  const { addToCart } = useCart();

  useEffect(() => {
    fetchProduct();
    // reset local UI state when navigating between products
    setSelectedImage(0);
    setSelectedSize(null);
    setSizeError(false);
    setCartMessage("");
    window.scrollTo({ top: 0, behavior: "instant" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function fetchProduct() {
    setLoading(true);
    setError("");
    try {
      const res = await api.get(`/product/${id}`);
      const data = res.data?.data || null;
      setProduct(data);

      if (data?.category?._id) {
        fetchRelated(data.category._id, data._id);
      } else {
        setRelatedLoading(false);
      }
    } catch (err) {
      console.error(err);
      setError(getErrorMessage(err, "Something went wrong while loading this product."));
    } finally {
      setLoading(false);
    }
  }

  async function fetchRelated(categoryId, currentProductId) {
    setRelatedLoading(true);
    try {
      const res = await api.get("/product", { params: { category: categoryId } });
      const list = Array.isArray(res.data?.data) ? res.data.data : [];
      setRelated(list.filter((p) => p._id !== currentProductId).slice(0, 8));
    } catch (err) {
      console.error(err);
      setRelated([]);
    } finally {
      setRelatedLoading(false);
    }
  }

  async function handleAddToCart() {
    // FIX: backend field is `size` (array), not `sizes`
    if (Array.isArray(product?.size) && product.size.length > 0 && !selectedSize) {
      setSizeError(true);
      return;
    }

    setAddingToCart(true);
    setCartMessage("");
    try {
      await addToCart(product._id, { size: selectedSize, quantity: 1 });
      setCartMessage("Added to cart!");
    } catch (err) {
      console.error(err);
      setCartMessage(getErrorMessage(err, "Couldn't add to cart. Please try again."));
    } finally {
      setAddingToCart(false);
    }
  }

  function handleSelectSize(size) {
    setSelectedSize(size);
    setSizeError(false);
  }

  function handleBuyNow() {
    if (Array.isArray(product?.size) && product.size.length > 0 && !selectedSize) {
      setSizeError(true);
      return;
    }
    const query = new URLSearchParams({
      type: "buyNow",
      productId: product._id,
      quantity: "1",
      ...(selectedSize ? { size: selectedSize } : {}),
    });
    navigate(`/checkout?${query.toString()}`);
  }

  if (loading) {
    return <ProductDetailSkeleton />;
  }

  if (error || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <p className="text-gray-500 mb-4">{error || "Product not found."}</p>
        <Link to="/products" className="text-indigo-600 font-medium hover:underline">
          Back to all products
        </Link>
      </div>
    );
  }

  const images =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : [product.thumbnailImage].filter(Boolean);

  const inStock = product.stock == null || product.stock > 0;
  // FIX: backend field is `size` (array), not `sizes`
  const hasSizes = Array.isArray(product.size) && product.size.length > 0;

  return (
    <section className="max-w-7xl mx-auto px-4 py-6 md:py-8">
      {/* ===== Breadcrumb ===== */}
      <nav className="text-sm text-gray-500 mb-4 md:mb-6 flex items-center gap-1.5 flex-wrap">
        <Link to="/" className="flex items-center gap-1 hover:text-indigo-600 shrink-0">
          <ChevronLeft size={14} className="md:hidden" />
          Home
        </Link>
        <span className="hidden md:inline">/</span>
        {product.category?.name && (
          <>
            <Link
              to={`/products?category=${product.category._id}`}
              className="hidden md:inline hover:text-indigo-600"
            >
              {product.category.name}
            </Link>
            <span className="hidden md:inline">/</span>
          </>
        )}
        <span className="hidden md:inline text-gray-700 line-clamp-1">{product.name}</span>
      </nav>

      {/* ===== Main content ===== */}
      <div className="grid md:grid-cols-2 gap-6 md:gap-10">
        {/* ----- Image gallery ----- */}
        <div>
          <div className="relative rounded-2xl border bg-gray-50 flex items-center justify-center overflow-hidden aspect-square">
            {product.discount > 0 && (
              <span className="absolute left-3 top-3 md:left-4 md:top-4 z-10 bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-md">
                -{product.discount}%
              </span>
            )}

            {images[selectedImage] ? (
              <img
                src={images[selectedImage]}
                alt={product.name}
                className="w-full h-full object-contain"
              />
            ) : (
              <span className="text-gray-400 text-sm">No image available</span>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-3 mt-4 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedImage(i)}
                  className={`shrink-0 w-16 h-16 md:w-20 md:h-20 rounded-lg border-2 overflow-hidden ${
                    selectedImage === i ? "border-indigo-600" : "border-gray-200"
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ----- Details ----- */}
        <div>
          {product.brand && (
            <p className="text-sm font-medium text-indigo-600 mb-1">{product.brand}</p>
          )}

          <h1 className="text-xl md:text-2xl font-bold text-gray-900">{product.name}</h1>

          <div className="flex items-center gap-2 mt-3">
            <div className="flex items-center gap-1 bg-green-50 text-green-700 text-sm font-medium px-2 py-0.5 rounded">
              <Star size={13} className="fill-green-700 text-green-700" />
              {Number(product.averageRating || 0).toFixed(1)}
            </div>
            {product.ratingCount != null && (
              <span className="text-sm text-gray-500">
                ({product.ratingCount.toLocaleString()} ratings)
              </span>
            )}
          </div>

          <div className="flex items-end gap-3 mt-4 flex-wrap">
            <span className="text-2xl md:text-3xl font-bold text-gray-900">
              ₹{product.actualPrice}
            </span>
            {product.price > product.actualPrice && (
              <span className="text-base md:text-lg text-gray-400 line-through">
                ₹{product.price}
              </span>
            )}
            {product.discount > 0 && (
              <span className="text-sm font-semibold text-green-600">
                {product.discount}% OFF
              </span>
            )}
          </div>
          <p className="text-xs text-gray-400 mt-1">(Inclusive of all taxes)</p>

          {product.description && (
            <p className="text-sm text-gray-600 leading-relaxed mt-4">
              {product.description}
            </p>
          )}

          <div className="space-y-2 mt-5 text-sm">
            {product.brand && (
              <div className="flex gap-3">
                <span className="w-20 text-gray-500 shrink-0">Brand</span>
                <span className="font-medium text-indigo-600">{product.brand}</span>
              </div>
            )}
            <div className="flex gap-3">
              <span className="w-20 text-gray-500 shrink-0">Stock</span>
              <span className={`font-medium ${inStock ? "text-green-600" : "text-red-500"}`}>
                {inStock ? "In Stock" : "Out of Stock"}
                {inStock && product.stock != null && ` (${product.stock} left)`}
              </span>
            </div>
          </div>

          {/* Size selector */}
          {hasSizes && (
            <div className="mt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Size</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.size.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => handleSelectSize(size)}
                    className={`w-12 h-11 rounded-lg border-2 text-sm font-medium flex items-center justify-center transition ${
                      selectedSize === size
                        ? "border-indigo-600 text-indigo-600 bg-indigo-50"
                        : "border-gray-200 text-gray-700 hover:border-gray-300"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
              {sizeError && (
                <p className="text-xs text-red-500 mt-2">Please select a size</p>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-3 mt-6">
            <button
              type="button"
              disabled={!inStock || addingToCart}
              onClick={handleAddToCart}
              className="flex-1 flex items-center justify-center gap-2 border-2 border-indigo-600 text-indigo-600 font-semibold py-3 rounded-xl hover:bg-indigo-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ShoppingCart size={18} />
              {addingToCart ? "Adding..." : "Add to Cart"}
            </button>
            <button
              type="button"
              disabled={!inStock}
              onClick={handleBuyNow}
              className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Zap size={18} />
              Buy Now
            </button>
          </div>

          {cartMessage && <p className="text-sm mt-2 text-gray-600">{cartMessage}</p>}

          {/* Trust badges */}
          <div className="grid grid-cols-3 gap-3 mt-6 pt-6 border-t text-center">
            <TrustBadge icon={<Truck size={18} />} label="Free Delivery" />
            <TrustBadge icon={<RotateCcw size={18} />} label="7 Day Return" />
            <TrustBadge icon={<ShieldCheck size={18} />} label="Secure Payment" />
          </div>
        </div>
      </div>

      {/* ===== Product Details table ===== */}
      <div className="mt-10 md:mt-14 border rounded-2xl p-5 md:p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Product Details</h2>
        <div className="divide-y">
          {product.description && (
            <DetailRow label="Description" value={product.description} />
          )}
          {product.brand && <DetailRow label="Brand" value={product.brand} />}
          <DetailRow
            label="Average Rating"
            value={`${Number(product.averageRating || 0).toFixed(1)} (${product.ratingCount || 0} ratings)`}
          />
          {hasSizes && <DetailRow label="Sizes" value={product.size.join(", ")} />}
          <DetailRow
            label="Stock"
            value={inStock ? `${product.stock ?? "In Stock"}` : "Out of Stock"}
          />
          {product.category?.name && (
            <DetailRow label="Category" value={product.category.name} />
          )}
          {Array.isArray(product.tags) && product.tags.length > 0 && (
            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3 py-3 text-sm">
              <span className="text-gray-500 sm:w-40 shrink-0">Tags</span>
              <div className="flex flex-wrap gap-2">
                {product.tags.map((tag) => (
                  <span
                    key={tag}
                    className="border rounded-full px-2.5 py-0.5 text-xs text-gray-600"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ===== Related products ===== */}
      {(relatedLoading || related.length > 0) && (
        <div className="mt-10 md:mt-14">
          <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-6">
            {product.category?.name ? `More in ${product.category.name}` : "Related Products"}
          </h2>

          {relatedLoading ? (
            <div className="grid gap-6 grid-cols-2 lg:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-95 rounded-2xl bg-gray-200 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid gap-6 grid-cols-2 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-3 py-3 text-sm">
      <span className="text-gray-500 sm:w-40 shrink-0">{label}</span>
      <span className="text-gray-800">{value}</span>
    </div>
  );
}

function TrustBadge({ icon, label }) {
  return (
    <div className="flex flex-col items-center gap-1.5 text-gray-600">
      {icon}
      <span className="text-[11px] md:text-xs">{label}</span>
    </div>
  );
}

function ProductDetailSkeleton() {
  return (
    <section className="max-w-7xl mx-auto px-4 py-6 md:py-8 animate-pulse">
      <div className="h-4 w-48 bg-gray-200 rounded mb-6" />
      <div className="grid md:grid-cols-2 gap-6 md:gap-10">
        <div className="aspect-square rounded-2xl bg-gray-200" />
        <div className="space-y-4">
          <div className="h-4 w-20 bg-gray-200 rounded" />
          <div className="h-7 w-3/4 bg-gray-200 rounded" />
          <div className="h-4 w-1/3 bg-gray-200 rounded" />
          <div className="h-9 w-1/3 bg-gray-200 rounded" />
          <div className="h-16 w-full bg-gray-200 rounded" />
          <div className="h-12 w-full bg-gray-200 rounded-xl mt-6" />
        </div>
      </div>
    </section>
  );
}