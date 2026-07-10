import { useEffect, useState } from "react";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../../services/axios";

export default function SellerShopSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    shopname: "",
    phone: "",
    address: {
      house: "",
      street: "",
      state: "",
      pincode: "",
    },
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get("/seller/profile");

      const seller = res.data.data;

      setForm({
        shopname: seller.shopname || "",
        phone: seller.phone || "",
        address: {
          house: seller.address?.house || "",
          street: seller.address?.street || "",
          state: seller.address?.state || "",
          pincode: seller.address?.pincode || "",
        },
      });
    } catch (err) {
      console.error(err);
      alert("Unable to load profile");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name.includes(".")) {
      const [parent, child] = name.split(".");

      setForm((prev) => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value,
        },
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);

    try {
      const res = await api.put("/seller/profile", form);

      alert(res.data.message);

      fetchProfile();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Update Failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <Loader2 size={40} className="animate-spin text-indigo-600" />
      </div>
    );
  }  return (
    <div className="max-w-4xl mx-auto p-6">

      <div className="mb-6 flex items-center gap-3">
        <Link
          to="/seller/dashboard"
          className="p-2 rounded-lg border hover:bg-gray-100"
        >
          <ArrowLeft size={18} />
        </Link>

        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Shop Settings
          </h1>
          <p className="text-sm text-gray-500">
            Update your shop information
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border rounded-2xl shadow-sm p-6 space-y-6"
      >
        {/* Shop Info */}

        <div>
          <h2 className="text-lg font-semibold mb-4">
            Shop Information
          </h2>

          <div className="grid md:grid-cols-2 gap-5">

            <div>
              <label className="block text-sm font-medium mb-2">
                Shop Name
              </label>

              <input
                type="text"
                name="shopname"
                value={form.shopname}
                onChange={handleChange}
                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Shop Name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Phone Number
              </label>

              <input
                type="text"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Phone Number"
              />
            </div>

          </div>
        </div>

        {/* Address */}

        <div>
          <h2 className="text-lg font-semibold mb-4">
            Address
          </h2>

          <div className="grid md:grid-cols-2 gap-5">

            <div>
              <label className="block text-sm font-medium mb-2">
                House
              </label>

              <input
                type="text"
                name="address.house"
                value={form.address.house}
                onChange={handleChange}
                className="w-full border rounded-lg px-4 py-3"
                placeholder="House No."
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Street
              </label>

              <input
                type="text"
                name="address.street"
                value={form.address.street}
                onChange={handleChange}
                className="w-full border rounded-lg px-4 py-3"
                placeholder="Street"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                State
              </label>

              <input
                type="text"
                name="address.state"
                value={form.address.state}
                onChange={handleChange}
                className="w-full border rounded-lg px-4 py-3"
                placeholder="State"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2">
                Pincode
              </label>

              <input
                type="text"
                name="address.pincode"
                value={form.address.pincode}
                onChange={handleChange}
                className="w-full border rounded-lg px-4 py-3"
                placeholder="Pincode"
              />
            </div>

          </div>
        </div>

        <div className="pt-2 flex justify-end">

          <button
            type="submit"
            disabled={saving}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-6 py-3 rounded-lg flex items-center gap-2"
          >
            {saving ? (
              <>
                <Loader2
                  size={18}
                  className="animate-spin"
                />
                Saving...
              </>
            ) : (
              <>
                <Save size={18} />
                Save Changes
              </>
            )}
          </button>

        </div>
      </form>

    </div>
  );
}