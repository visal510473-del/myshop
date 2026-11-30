
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Plus,
    Pencil,
    Trash2,
    X,
    Package,
    RefreshCw,
} from "lucide-react";

import api from "../services/api";

function AdminProducts({ embedded = false }) {
    const navigate = useNavigate();

    // =========================
    // STATE
    // =========================

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const initialForm = {
        category_id: "",
        name: "",
        description: "",
        price: "",
        stock: "",
        image: "",
    };

    const [form, setForm] = useState(initialForm);

    // =========================
    // REMOVE DUPLICATE CATEGORIES
    // =========================

    const uniqueCategories = useMemo(() => {
        const seen = new Set();

        return categories.filter((item) => {
            const name = String(item.name || "")
                .trim()
                .toLowerCase();

            if (!name || seen.has(name)) {
                return false;
            }

            seen.add(name);
            return true;
        });
    }, [categories]);

    // =========================
    // CHECK ADMIN
    // =========================

    let user = null;

    try {
        user = JSON.parse(localStorage.getItem("user"));
    } catch {
        user = null;
    }

    const isAdmin = user?.role === "admin";

    // =========================
    // FETCH DATA
    // =========================

    const fetchData = async () => {
        setLoading(true);
        setError("");

        try {
            const [
                productResponse,
                categoryResponse,
            ] = await Promise.all([
                api.get("/products"),
                api.get("/categories"),
            ]);

            const productData = productResponse.data;
            const categoryData = categoryResponse.data;

            const productList = Array.isArray(productData)
                ? productData
                : productData.data ||
                  productData.products ||
                  [];

            const categoryList = Array.isArray(categoryData)
                ? categoryData
                : categoryData.data ||
                  categoryData.categories ||
                  [];

            setProducts(productList);
            setCategories(categoryList);

        } catch (err) {
            console.error(
                "FETCH ERROR:",
                err.response?.data || err.message
            );

            setError(
                err.response?.data?.message ||
                "Unable to load products."
            );
        } finally {
            setLoading(false);
        }
    };

    // =========================
    // LOAD DATA
    // =========================

    useEffect(() => {
        if (!localStorage.getItem("token")) {
            navigate("/login");
            return;
        }

        if (isAdmin) {
            fetchData();
        } else {
            setLoading(false);
        }
    }, []);

    // =========================
    // HANDLE INPUT
    // =========================

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // =========================
    // OPEN ADD FORM
    // =========================

    const openAddForm = () => {
        setEditingId(null);
        setForm(initialForm);
        setError("");
        setSuccess("");
        setShowForm(true);
    };

    // =========================
    // OPEN EDIT FORM
    // =========================

    const openEditForm = (product) => {
        setEditingId(product.id);

        setForm({
            category_id: product.category_id || "",
            name: product.name || "",
            description: product.description || "",
            price: product.price || "",
            stock: product.stock ?? "",
            image: product.image || "",
        });

        setError("");
        setSuccess("");
        setShowForm(true);
    };

    // =========================
    // SAVE PRODUCT
    // =========================

    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setError("");
        setSuccess("");

        const payload = {
            category_id: Number(form.category_id),
            name: form.name.trim(),
            description: form.description.trim(),
            price: Number(form.price),
            stock: Number(form.stock),
            image: form.image.trim() || null,
        };

        try {
            if (editingId) {
                await api.put(
                    `/products/${editingId}`,
                    payload
                );

                setSuccess("Product updated successfully.");

            } else {
                await api.post("/products", payload);

                setSuccess("Product added successfully.");
            }

            setShowForm(false);
            setForm(initialForm);
            setEditingId(null);

            await fetchData();

        } catch (err) {
            console.error(
                "SAVE ERROR:",
                err.response?.data || err.message
            );

            const validationErrors =
                err.response?.data?.errors;

            if (validationErrors) {
                setError(
                    Object.values(validationErrors)
                        .flat()
                        .join(" ")
                );
            } else {
                setError(
                    err.response?.data?.message ||
                    "Unable to save product. Please try again."
                );
            }

        } finally {
            setSaving(false);
        }
    };

    // =========================
    // DELETE PRODUCT
    // =========================

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this product?"
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");

        try {
            await api.delete(`/products/${id}`);

            setProducts((previous) =>
                previous.filter(
                    (product) => product.id !== id
                )
            );

            setSuccess("Product deleted successfully.");

        } catch (err) {
            console.error(
                "DELETE ERROR:",
                err.response?.data || err.message
            );

            setError(
                err.response?.data?.message ||
                "Unable to delete product."
            );
        }
    };

    // =========================
    // PRICE FORMAT
    // =========================

    const formatPrice = (price) => {
        const amount = Number(price);

        return Number.isFinite(amount)
            ? `$${amount.toFixed(2)}`
            : "$0.00";
    };

    // =========================
    // ACCESS DENIED
    // =========================

    if (!loading && !isAdmin) {
        return (
            <main className="min-h-screen flex items-center justify-center px-5">
                <div className="text-center">

                    <h1 className="text-3xl font-serif mb-3">
                        Access Denied
                    </h1>

                    <p className="text-gray-500 mb-6">
                        Only administrators can access this page.
                    </p>

                    <Link
                        to="/"
                        className="bg-black text-white px-6 py-3 inline-block"
                    >
                        Back to Home
                    </Link>

                </div>
            </main>
        );
    }

    // =========================
    // MAIN UI
    // =========================

    return (
        <main
            className={`bg-[#f8f8f6] ${
                embedded ? "w-full" : "min-h-screen"
            }`}
        >

            {/* HEADER */}

            <section className="bg-white border-b border-gray-200">

                <div className="max-w-7xl mx-auto px-5 lg:px-10 py-10">

                    <p className="text-xs tracking-[4px] text-gray-400 mb-3">
                        MYSHOP ADMINISTRATION
                    </p>

                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">

                        <div>

                            <h1 className="text-3xl md:text-4xl font-serif">
                                Product Management
                            </h1>

                            <p className="text-sm text-gray-500 mt-2">
                                Manage your shop products.
                            </p>

                        </div>

                        <button
                            onClick={openAddForm}
                            className="flex items-center justify-center gap-2 bg-black text-white px-6 py-3 hover:bg-gray-800 transition"
                        >
                            <Plus size={18} />
                            Add Product
                        </button>

                    </div>

                </div>

            </section>

            {/* CONTENT */}

            <section className="max-w-7xl mx-auto px-5 lg:px-10 py-10">

                {/* MESSAGES */}

                {error && (
                    <div className="bg-red-50 text-red-700 border border-red-200 p-4 mb-5 text-sm">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="bg-green-50 text-green-700 border border-green-200 p-4 mb-5 text-sm">
                        {success}
                    </div>
                )}

                {/* PRODUCT COUNT */}

                <div className="bg-white border border-gray-200 p-5 mb-7 flex items-center gap-4">

                    <div className="bg-gray-100 p-3">
                        <Package size={25} />
                    </div>

                    <div>

                        <p className="text-2xl font-semibold">
                            {products.length}
                        </p>

                        <p className="text-xs text-gray-500">
                            Total Products
                        </p>

                    </div>

                </div>

                {/* LOADING */}

                {loading ? (

                    <div className="text-center py-20">

                        <RefreshCw
                            className="animate-spin mx-auto mb-4"
                            size={28}
                        />

                        <p className="text-gray-500">
                            Loading products...
                        </p>

                    </div>

                ) : (

                    /* PRODUCT TABLE */

                    <div className="bg-white border border-gray-200 overflow-x-auto">

                        <table className="w-full min-w-[750px] text-left">

                            <thead className="bg-gray-100 text-xs uppercase tracking-wider text-gray-500">

                                <tr>
                                    <th className="px-5 py-4">Product</th>
                                    <th className="px-5 py-4">Category</th>
                                    <th className="px-5 py-4">Price</th>
                                    <th className="px-5 py-4">Stock</th>
                                    <th className="px-5 py-4 text-center">
                                        Actions
                                    </th>
                                </tr>

                            </thead>

                            <tbody>

                                {products.length > 0 ? (

                                    products.map((product) => (

                                        <tr
                                            key={product.id}
                                            className="border-t border-gray-100 hover:bg-gray-50"
                                        >

                                            {/* PRODUCT */}

                                            <td className="px-5 py-4">

                                                <div className="flex items-center gap-4">

                                                    <img
                                                        src={
                                                            product.image ||
                                                            "https://placehold.co/100x120?text=MyShop"
                                                        }
                                                        alt={product.name}
                                                        onError={(e) => {
                                                            e.currentTarget.onerror = null;
                                                            e.currentTarget.src =
                                                                "https://placehold.co/100x120?text=MyShop";
                                                        }}
                                                        className="w-14 h-16 object-cover bg-gray-100"
                                                    />

                                                    <div>

                                                        <p className="font-medium text-sm">
                                                            {product.name}
                                                        </p>

                                                        <p className="text-xs text-gray-400 mt-1">
                                                            ID: {product.id}
                                                        </p>

                                                    </div>

                                                </div>

                                            </td>

                                            {/* CATEGORY */}

                                            <td className="px-5 py-4 text-sm text-gray-600">

                                                {product.category?.name ||
                                                    categories.find(
                                                        (item) =>
                                                            Number(item.id) ===
                                                            Number(product.category_id)
                                                    )?.name ||
                                                    "Uncategorized"}

                                            </td>

                                            {/* PRICE */}

                                            <td className="px-5 py-4 text-sm">
                                                {formatPrice(product.price)}
                                            </td>

                                            {/* STOCK */}

                                            <td className="px-5 py-4 text-sm">
                                                {product.stock}
                                            </td>

                                            {/* ACTIONS */}

                                            <td className="px-5 py-4">

                                                <div className="flex justify-center gap-2">

                                                    <button
                                                        onClick={() =>
                                                            openEditForm(product)
                                                        }
                                                        title="Edit Product"
                                                        className="p-2 border border-gray-200 hover:bg-black hover:text-white transition"
                                                    >
                                                        <Pencil size={16} />
                                                    </button>

                                                    <button
                                                        onClick={() =>
                                                            handleDelete(product.id)
                                                        }
                                                        title="Delete Product"
                                                        className="p-2 border border-gray-200 text-red-600 hover:bg-red-600 hover:text-white transition"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>

                                                </div>

                                            </td>

                                        </tr>

                                    ))

                                ) : (

                                    <tr>
                                        <td
                                            colSpan="5"
                                            className="text-center py-16 text-gray-500"
                                        >
                                            No products available.
                                        </td>
                                    </tr>

                                )}

                            </tbody>

                        </table>

                    </div>

                )}

                {/* BACK TO SHOP */}

                <div className="mt-7">

                    <Link
                        to="/products"
                        className="text-sm underline text-gray-500 hover:text-black"
                    >
                        View Customer Shop
                    </Link>

                </div>

            </section>

            {/* =========================
                ADD / EDIT MODAL
            ========================= */}

            {showForm && (

                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">

                    <div className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto">

                        {/* MODAL HEADER */}

                        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5">

                            <div>

                                <h2 className="text-2xl font-serif">
                                    {editingId
                                        ? "Edit Product"
                                        : "Add New Product"}
                                </h2>

                                <p className="text-xs text-gray-500 mt-1">
                                    Enter your product information.
                                </p>

                            </div>

                            <button
                                onClick={() => setShowForm(false)}
                                className="p-2 hover:bg-gray-100"
                            >
                                <X size={20} />
                            </button>

                        </div>

                        {/* FORM */}

                        <form
                            onSubmit={handleSubmit}
                            className="p-6 space-y-5"
                        >

                            {/* NAME */}

                            <div>

                                <label className="block text-sm font-medium mb-2">
                                    Product Name *
                                </label>

                                <input
                                    type="text"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    required
                                    maxLength={255}
                                    placeholder="Enter product name"
                                    className="w-full border border-gray-300 px-4 py-3 outline-none focus:border-black"
                                />

                            </div>

                            {/* CATEGORY */}

                            <div>

                                <label className="block text-sm font-medium mb-2">
                                    Category *
                                </label>

                                <select
                                    name="category_id"
                                    value={form.category_id}
                                    onChange={handleChange}
                                    required
                                    className="w-full border border-gray-300 px-4 py-3 bg-white outline-none focus:border-black"
                                >

                                    <option value="">
                                        Select Category
                                    </option>

                                    {uniqueCategories.map((item) => (

                                        <option
                                            key={item.id}
                                            value={item.id}
                                        >
                                            {item.name}
                                        </option>

                                    ))}

                                </select>

                            </div>

                            {/* DESCRIPTION */}

                            <div>

                                <label className="block text-sm font-medium mb-2">
                                    Description
                                </label>

                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                    rows="3"
                                    placeholder="Enter product description"
                                    className="w-full border border-gray-300 px-4 py-3 outline-none focus:border-black"
                                />

                            </div>

                            {/* PRICE & STOCK */}

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                                <div>

                                    <label className="block text-sm font-medium mb-2">
                                        Price ($) *
                                    </label>

                                    <input
                                        type="number"
                                        name="price"
                                        value={form.price}
                                        onChange={handleChange}
                                        required
                                        min="0"
                                        step="0.01"
                                        placeholder="15.00"
                                        className="w-full border border-gray-300 px-4 py-3 outline-none focus:border-black"
                                    />

                                </div>

                                <div>

                                    <label className="block text-sm font-medium mb-2">
                                        Stock *
                                    </label>

                                    <input
                                        type="number"
                                        name="stock"
                                        value={form.stock}
                                        onChange={handleChange}
                                        required
                                        min="0"
                                        step="1"
                                        placeholder="20"
                                        className="w-full border border-gray-300 px-4 py-3 outline-none focus:border-black"
                                    />

                                </div>

                            </div>

                            {/* IMAGE URL */}

                            <div>

                                <label className="block text-sm font-medium mb-2">
                                    Product Image URL
                                </label>

                                <input
                                    type="url"
                                    name="image"
                                    value={form.image}
                                    onChange={handleChange}
                                    placeholder="https://example.com/image.jpg"
                                    className="w-full border border-gray-300 px-4 py-3 outline-none focus:border-black"
                                />

                                {form.image && (
                                    <img
                                        src={form.image}
                                        alt="Product preview"
                                        onError={(e) => {
                                            e.currentTarget.style.display = "none";
                                        }}
                                        className="mt-4 w-28 h-32 object-cover border border-gray-200"
                                    />
                                )}

                            </div>

                            {/* FORM ERROR */}

                            {error && (
                                <p className="text-sm text-red-600">
                                    {error}
                                </p>
                            )}

                            {/* BUTTONS */}

                            <div className="flex flex-col sm:flex-row justify-end gap-3 pt-3">

                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    className="border border-gray-300 px-6 py-3 hover:bg-gray-100"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="bg-black text-white px-7 py-3 hover:bg-gray-800 disabled:opacity-50"
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingId
                                            ? "Update Product"
                                            : "Add Product"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </main>
    );
}

export default AdminProducts;
