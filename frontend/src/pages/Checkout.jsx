
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle, ShoppingBag } from "lucide-react";
import api from "../services/api";

export default function Checkout() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [orderId, setOrderId] = useState(null);

  const [form, setForm] = useState({
    customer_name: "",
    phone: "",
    address: "",
    notes: "",
  });

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    fetchCart();
  }, [navigate]);

  const fetchCart = async () => {
    try {
      setLoading(true);

      const response = await api.get("/cart");
      const data = response.data;

      const cartItems =
        data.items ||
        data.cart ||
        data.data ||
        [];

      setItems(Array.isArray(cartItems) ? cartItems : []);

      const calculatedTotal = cartItems.reduce((sum, item) => {
        const price = Number(item.product?.price || 0);
        const quantity = Number(item.quantity || 0);
        return sum + price * quantity;
      }, 0);

      setTotal(Number(data.total ?? calculatedTotal));
    } catch (err) {
      console.error("Cart error:", err);
      setError(
        err.response?.data?.message ||
        "មិនអាចទាញយក Cart បានទេ។ សូមព្យាយាមម្ដងទៀត។"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    setError("");

    if (items.length === 0) {
      setError("Cart របស់អ្នកមិនមាន Product ទេ។");
      return;
    }

    try {
      setSubmitting(true);

      const response = await api.post("/checkout", form);

      const order =
        response.data.order ||
        response.data.data ||
        response.data;

      setOrderId(order?.id || null);
      setSuccess(true);

      // Laravel បានសម្អាត Cart រួចហើយក្រោយ Checkout ជោគជ័យ
      setItems([]);
      setTotal(0);
    } catch (err) {
      console.error("Checkout error:", err);

      const errors = err.response?.data?.errors;
      if (errors) {
        const firstError = Object.values(errors).flat()[0];
        setError(firstError || "សូមពិនិត្យព័ត៌មានដែលបានបញ្ចូល។");
      } else {
        setError(
          err.response?.data?.message ||
          "Checkout មិនជោគជ័យទេ។ សូមព្យាយាមម្ដងទៀត។"
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading Checkout...</p>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center px-5">
        <div className="max-w-lg w-full text-center py-16">
          <CheckCircle size={65} className="mx-auto mb-6 text-green-600" />

          <h1 className="font-serif text-4xl mb-4">
            Order Successful!
          </h1>

          <p className="text-gray-500 mb-3">
            អរគុណសម្រាប់ការបញ្ជាទិញពី MYSHOP។
          </p>

          {orderId && (
            <p className="text-sm text-gray-700 mb-6">
              Order ID: <strong>#{orderId}</strong>
            </p>
          )}

          <button
            onClick={() => navigate("/")}
            className="bg-black text-white px-8 py-3 hover:bg-gray-800 transition"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-6xl mx-auto px-5 py-12">

        <Link
          to="/cart"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-black mb-8"
        >
          <ArrowLeft size={16} />
          Back to Cart
        </Link>

        <div className="mb-10">
          <p className="text-xs tracking-[0.3em] text-gray-500 mb-3">
            MYSHOP / CHECKOUT
          </p>

          <h1 className="font-serif text-4xl md:text-5xl">
            Checkout
          </h1>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 border border-red-200 p-4 mb-6">
            {error}
          </div>
        )}

        {items.length === 0 ? (
          <div className="text-center py-20">
            <ShoppingBag size={48} className="mx-auto mb-5 text-gray-400" />

            <h2 className="font-serif text-2xl mb-3">
              Your Cart is Empty
            </h2>

            <p className="text-gray-500 mb-6">
              សូមជ្រើសរើស Product មុនពេល Checkout។
            </p>

            <Link
              to="/products"
              className="inline-block bg-black text-white px-8 py-3"
            >
              Shop Now
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">

            {/* Customer Information */}
            <div className="lg:col-span-2">
              <h2 className="font-serif text-2xl mb-6">
                Shipping Information
              </h2>

              <form onSubmit={handleCheckout} className="space-y-5">

                <div>
                  <label className="block text-sm mb-2">
                    Customer Name *
                  </label>

                  <input
                    type="text"
                    name="customer_name"
                    value={form.customer_name}
                    onChange={handleChange}
                    required
                    placeholder="Enter your full name"
                    className="w-full border border-gray-300 px-4 py-3 outline-none focus:border-black"
                  />
                </div>

                <div>
                  <label className="block text-sm mb-2">
                    Phone Number *
                  </label>

                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    required
                    placeholder="Enter your phone number"
                    className="w-full border border-gray-300 px-4 py-3 outline-none focus:border-black"
                  />
                </div>

                <div>
                  <label className="block text-sm mb-2">
                    Delivery Address *
                  </label>

                  <textarea
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    required
                    rows="4"
                    placeholder="Enter your delivery address"
                    className="w-full border border-gray-300 px-4 py-3 outline-none focus:border-black resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm mb-2">
                    Notes (Optional)
                  </label>

                  <textarea
                    name="notes"
                    value={form.notes}
                    onChange={handleChange}
                    rows="3"
                    placeholder="Additional information..."
                    className="w-full border border-gray-300 px-4 py-3 outline-none focus:border-black resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-black text-white py-4 hover:bg-gray-800 transition disabled:bg-gray-400"
                >
                  {submitting ? "Processing..." : "Place Order"}
                </button>

              </form>
            </div>

            {/* Order Summary */}
            <div>
              <div className="bg-gray-50 p-6">
                <h2 className="font-serif text-2xl mb-6">
                  Order Summary
                </h2>

                <div className="space-y-5">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex gap-4 border-b border-gray-200 pb-5"
                    >
                      <img
                        src={
                          item.product?.image ||
                          "https://placehold.co/100x120?text=Product"
                        }
                        alt={item.product?.name || "Product"}
                        className="w-20 h-24 object-cover bg-gray-200"
                      />

                      <div className="flex-1">
                        <h3 className="font-medium text-sm">
                          {item.product?.name || "Product"}
                        </h3>

                        <p className="text-gray-500 text-sm mt-1">
                          Qty: {item.quantity}
                        </p>

                        <p className="text-sm mt-2">
                          $
                          {(
                            Number(item.product?.price || 0) *
                            Number(item.quantity || 0)
                          ).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between mt-6 text-lg font-semibold">
                  <span>Total</span>
                  <span>${Number(total).toFixed(2)}</span>
                </div>

                <p className="text-xs text-gray-500 mt-4">
                  Payment method: Cash on Delivery (COD)
                </p>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
