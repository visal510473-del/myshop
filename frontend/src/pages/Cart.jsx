
import { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Trash2, ArrowLeft, ShoppingBag } from "lucide-react";
import api from "../services/api";

function Cart() {
    const navigate = useNavigate();

    const [items, setItems] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updating, setUpdating] = useState(null);

    // Fetch Cart
    const fetchCart = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/cart");
            const data = response.data;

            const cartItems =
                data.items ||
                data.cart ||
                data.data ||
                [];

            const validItems = Array.isArray(cartItems)
                ? cartItems
                : [];

            setItems(validItems);

            const calculatedTotal = validItems.reduce(
                (sum, item) => {
                    return (
                        sum +
                        Number(item.product?.price || 0) *
                        Number(item.quantity || 0)
                    );
                },
                0
            );

            setTotal(
                Number(data.total ?? calculatedTotal)
            );

        } catch (err) {
            console.error("Fetch Cart Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load your cart."
            );

            setItems([]);
            setTotal(0);

        } finally {
            setLoading(false);
        }
    }, []);

    // Check Login
    useEffect(() => {
        if (!localStorage.getItem("token")) {
            navigate("/login");
            return;
        }

        fetchCart();
    }, [navigate, fetchCart]);

    // Update Quantity
    const updateQuantity = async (id, quantity) => {
        if (quantity < 1) return;

        try {
            setUpdating(id);
            setError("");

            await api.put(`/cart/${id}`, {
                quantity: Number(quantity),
            });

            await fetchCart();

            window.dispatchEvent(
                new Event("cartUpdated")
            );

        } catch (err) {
            console.error("Update Cart Error:", err);

            alert(
                err.response?.data?.message ||
                "Unable to update quantity."
            );

        } finally {
            setUpdating(null);
        }
    };

    // Remove Product
    const removeItem = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to remove this product?"
        );

        if (!confirmDelete) return;

        try {
            setUpdating(id);
            setError("");

            await api.delete(`/cart/${id}`);

            await fetchCart();

            window.dispatchEvent(
                new Event("cartUpdated")
            );

        } catch (err) {
            console.error("Remove Cart Error:", err);

            alert(
                err.response?.data?.message ||
                "Unable to remove product."
            );

        } finally {
            setUpdating(null);
        }
    };

    // Loading
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-gray-500">
                    Loading your cart...
                </p>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-white">

            <div className="max-w-6xl mx-auto px-5 lg:px-10 py-16">

                {/* Header */}
                <div className="mb-12">

                    <p className="text-xs tracking-[4px] text-gray-400 mb-4">
                        YOUR SELECTION
                    </p>

                    <h1 className="text-4xl md:text-5xl font-serif">
                        Shopping Bag
                    </h1>

                </div>

                {/* Error */}
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-600 px-5 py-4 mb-8">
                        {error}
                    </div>
                )}

                {/* Empty Cart */}
                {items.length === 0 ? (

                    <div className="text-center py-24 border-y border-gray-200">

                        <ShoppingBag
                            size={55}
                            strokeWidth={1}
                            className="mx-auto mb-6 text-gray-400"
                        />

                        <h2 className="text-3xl font-serif mb-4">
                            Your Bag is Empty
                        </h2>

                        <p className="text-sm text-gray-500 mb-8">
                            Discover something special for your wardrobe.
                        </p>

                        <Link
                            to="/products"
                            className="inline-block bg-black text-white px-9 py-4 text-xs tracking-widest hover:bg-gray-800 transition"
                        >
                            CONTINUE SHOPPING
                        </Link>

                    </div>

                ) : (

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">

                        {/* Cart Products */}
                        <div className="lg:col-span-2">

                            <div className="flex justify-between border-b border-gray-200 pb-5 mb-2">

                                <h2 className="font-serif text-2xl">
                                    Your Products
                                </h2>

                                <span className="text-sm text-gray-500">
                                    {items.length} Items
                                </span>

                            </div>

                            {items.map((item) => {

                                const product = item.product;

                                if (!product) return null;

                                const price = Number(product.price || 0);
                                const quantity = Number(item.quantity || 0);
                                const subtotal = price * quantity;

                                const isUpdating = updating === item.id;

                                return (
                                    <div
                                        key={item.id}
                                        className="flex gap-5 py-7 border-b border-gray-200"
                                    >

                                        {/* Image */}
                                        <Link to={`/product/${product.id}`}>
                                            <img
                                                src={
                                                    product.image ||
                                                    "https://placehold.co/300x400?text=MyShop"
                                                }
                                                alt={product.name}
                                                className="w-28 h-36 object-cover bg-gray-100"
                                            />
                                        </Link>

                                        {/* Information */}
                                        <div className="flex-1">

                                            <Link
                                                to={`/product/${product.id}`}
                                                className="font-medium text-base hover:underline"
                                            >
                                                {product.name}
                                            </Link>

                                            {/* Price */}
                                            <p className="text-sm text-gray-500 mt-2">
                                                ${price.toFixed(2)}
                                            </p>

                                            {/* Selected Size */}
                                            {item.size !== null &&
                                                item.size !== undefined &&
                                                item.size !== "" && (
                                                    <p className="text-sm text-gray-600 mt-2">
                                                        Size:{" "}
                                                        <span className="font-semibold text-black">
                                                            {item.size}
                                                        </span>
                                                    </p>
                                                )}

                                            {/* Stock */}
                                            <p className="text-xs text-gray-400 mt-2">
                                                Stock: {product.stock}
                                            </p>

                                            {/* Quantity */}
                                            <div className="flex items-center gap-4 mt-5">

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        updateQuantity(
                                                            item.id,
                                                            quantity - 1
                                                        )
                                                    }
                                                    disabled={
                                                        quantity <= 1 ||
                                                        isUpdating
                                                    }
                                                    className="border border-gray-300 w-8 h-8 hover:bg-gray-100 disabled:opacity-30"
                                                >
                                                    -
                                                </button>

                                                <span className="text-sm min-w-5 text-center">
                                                    {quantity}
                                                </span>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        updateQuantity(
                                                            item.id,
                                                            quantity + 1
                                                        )
                                                    }
                                                    disabled={
                                                        quantity >= Number(product.stock) ||
                                                        isUpdating
                                                    }
                                                    className="border border-gray-300 w-8 h-8 hover:bg-gray-100 disabled:opacity-30"
                                                >
                                                    +
                                                </button>

                                                {/* Remove */}
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        removeItem(item.id)
                                                    }
                                                    disabled={isUpdating}
                                                    className="ml-auto text-gray-400 hover:text-red-600 disabled:opacity-30"
                                                    title="Remove Product"
                                                >
                                                    <Trash2 size={19} />
                                                </button>

                                            </div>

                                            {isUpdating && (
                                                <p className="text-xs text-gray-400 mt-2">
                                                    Updating...
                                                </p>
                                            )}

                                            {/* Subtotal */}
                                            <p className="text-sm font-medium mt-4">
                                                Subtotal: ${subtotal.toFixed(2)}
                                            </p>

                                        </div>

                                    </div>
                                );
                            })}

                            {/* Continue Shopping */}
                            <Link
                                to="/products"
                                className="inline-flex items-center gap-2 mt-8 text-sm text-gray-500 hover:text-black"
                            >
                                <ArrowLeft size={16} />
                                Continue Shopping
                            </Link>

                        </div>

                        {/* Order Summary */}
                        <div className="bg-[#f6f6f4] p-7 h-fit">

                            <h2 className="text-2xl font-serif mb-7">
                                Order Summary
                            </h2>

                            <div className="flex justify-between mb-5 text-sm">
                                <span className="text-gray-600">
                                    Subtotal
                                </span>

                                <span>
                                    ${total.toFixed(2)}
                                </span>
                            </div>

                            <div className="flex justify-between mb-6 text-sm">
                                <span className="text-gray-600">
                                    Shipping
                                </span>

                                <span>Free</span>
                            </div>

                            <div className="border-t border-gray-300 pt-6 flex justify-between font-semibold mb-8">

                                <span>Total</span>

                                <span className="text-lg">
                                    ${total.toFixed(2)}
                                </span>

                            </div>

                            {/* Checkout */}
                            <button
                                type="button"
                                onClick={() => navigate("/checkout")}
                                className="w-full bg-black text-white py-4 text-xs tracking-widest hover:bg-gray-800 transition"
                            >
                                PROCEED TO CHECKOUT
                            </button>

                            <p className="text-xs text-gray-400 text-center mt-5">
                                Secure Checkout · MYSHOP
                            </p>

                        </div>

                    </div>

                )}

            </div>

        </main>
    );
}

export default Cart;
