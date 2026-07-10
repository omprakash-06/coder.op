import { Link } from "react-router-dom";
import { Package } from "lucide-react";
import { useState } from "react";

export default function CategoryCard({ category }) {
  const [imgError, setImgError] = useState(false); // FIX: fallback to icon if image fails to load

  return (
    <Link
      to={`/products?category=${category._id}`}
      className="flex flex-col items-center gap-2 shrink-0 group"
    >
      <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden transition group-hover:ring-2 group-hover:ring-indigo-500">
        {category.image && !imgError ? (
          <img
            src={category.image}
            alt={category.name}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <Package className="text-gray-400" size={26} />
        )}
      </div>

      <span className="text-xs md:text-sm font-medium text-gray-700 text-center group-hover:text-indigo-600">
        {category.name}
      </span>
    </Link>
  );
}
