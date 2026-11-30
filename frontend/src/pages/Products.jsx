
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
    Search,
    SlidersHorizontal,
    RefreshCw,
    ShoppingBag,
} from "lucide-react";

import api from "../services/api";

function Products() {
    // =========================
    // STATE
    // =========================

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);

    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("all");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // =========================
    // FETCH PRODUCTS & CATEGORIES
    // =========================

    const fetchData = async () => {
        setLoading(true);
        setError("");

        // Fetch Products
        try {
            const response = await api.get("/products");

            console.log("PRODUCT API:", response.data);

            const data = response.data;

            const productList = Array.isArray(data)
                ? data
                : data.data || data.products || [];

            setProducts(productList);

        } catch (err) {
            console.error(
                "PRODUCT ERROR:",
                err.response?.data || err.message
            );

            setProducts([]);

            setError(
                err.response?.data?.message ||
                "Unable to load products. Please try again."
            );
        }

        // Fetch Categories
        try {
            const response = await api.get("/categories");

            console.log("CATEGORY API:", response.data);

            const data = response.data;

            const categoryList = Array.isArray(data)
                ? data
                : data.data || data.categories || [];

            setCategories(categoryList);

        } catch (err) {
            console.error(
                "CATEGORY ERROR:",
                err.response?.data || err.message
            );

            setCategories([]);
        }

        setLoading(false);
    };

    // Load data when page opens
    useEffect(() => {
        fetchData();
    }, []);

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
    // SEARCH & CATEGORY FILTER
    // =========================

    const filteredProducts = useMemo(() => {
        return products.filter((product) => {
            const productName = product.name || "";

            const matchesSearch = productName
                .toLowerCase()
                .includes(search.toLowerCase());

            const matchesCategory =
                category === "all" ||
                String(product.category_id) === String(category);

            return matchesSearch && matchesCategory;
        });
    }, [products, search, category]);

    // =========================
    // FORMAT PRICE
    // =========================

    const formatPrice = (price) => {
        const amount = Number(price);

        return Number.isFinite(amount)
            ? `$${amount.toFixed(2)}`
            : "$0.00";
    };

    // =========================
    // PAGE UI
    // =========================

    return (
        <main className="min-h-screen bg-white">

            {/* PAGE HEADER */}

            <section className="bg-[#f5f5f3] py-16 md:py-20 text-center px-5">

                <p className="text-xs tracking-[5px] text-gray-500 mb-4">
                    MYSHOP COLLECTION
                </p>

                <h1 className="text-4xl md:text-5xl font-serif mb-4">
                    All Products
                </h1>

                <p className="text-sm text-gray-500">
                    Discover your personal style.
                </p>

            </section>

            {/* PRODUCTS SECTION */}

            <section className="max-w-7xl mx-auto px-5 lg:px-10 py-12 md:py-14">

                {/* SEARCH & FILTER */}

                <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-5 mb-10">

                    {/* Search */}

                    <div className="relative w-full md:max-w-md">

                        <Search
                            size={19}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <input
                            type="text"
                            placeholder="Search products..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full border border-gray-300 py-3 pl-12 pr-4 outline-none focus:border-black transition"
                        />

                    </div>

                    {/* Category Filter */}

                    <div className="flex items-center gap-3">

                        <SlidersHorizontal
                            size={19}
                            className="text-gray-600"
                        />

                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="w-full md:w-auto border border-gray-300 px-4 py-3 bg-white outline-none focus:border-black"
                        >

                            <option value="all">
                                All Categories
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

                </div>

                {/* RESULT COUNT */}

                {!loading && !error && (
                    <div className="flex justify-between items-center mb-7">

                        <p className="text-sm text-gray-500">
                            {filteredProducts.length} Products Found
                        </p>

                        {(search || category !== "all") && (
                            <button
                                onClick={() => {
                                    setSearch("");
                                    setCategory("all");
                                }}
                                className="text-xs underline text-gray-500 hover:text-black"
                            >
                                Clear Filters
                            </button>
                        )}

                    </div>
                )}

                {/* LOADING */}

                {loading && (
                    <div className="text-center py-24">

                        <RefreshCw
                            size={30}
                            className="animate-spin mx-auto mb-4 text-gray-500"
                        />

                        <p className="text-gray-500">
                            Loading products...
                        </p>

                    </div>
                )}

                {/* ERROR */}

                {!loading && error && (
                    <div className="text-center py-20">

                        <p className="text-red-600 mb-5">
                            {error}
                        </p>

                        <button
                            onClick={fetchData}
                            className="bg-black text-white px-7 py-3 hover:bg-gray-800 transition"
                        >
                            Try Again
                        </button>

                    </div>
                )}

                {/* PRODUCT GRID */}

                {!loading && !error && (

                    filteredProducts.length > 0 ? (

                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 lg:gap-7">

                            {filteredProducts.map((product) => (

                                <Link
                                    to={`/product/${product.id}`}
                                    key={product.id}
                                    className="group"
                                >

                                    {/* Product Image */}

                                    <div className="aspect-[3/4] bg-gray-100 overflow-hidden mb-4">

                                        <img
                                            src={
                                                product.image ||
                                                "https://placehold.co/600x800?text=MyShop"
                                            }
                                            alt={product.name || "Product"}
                                            onError={(e) => {
                                                e.currentTarget.onerror = null;
                                                e.currentTarget.src =
                                                    "https://placehold.co/600x800?text=MyShop";
                                            }}
                                            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                                        />

                                    </div>

                                    {/* Category */}

                                    <p className="text-xs text-gray-400 mb-2">
                                        {product.category?.name || "Fashion"}
                                    </p>

                                    {/* Product Name */}

                                    <h3 className="text-sm font-medium mb-2 line-clamp-2 group-hover:underline">
                                        {product.name || "Unnamed Product"}
                                    </h3>

                                    {/* Price */}

                                    <p className="text-sm text-gray-600">
                                        {formatPrice(product.price)}
                                    </p>

                                    {/* Stock */}

                                    <p className="text-xs text-gray-400 mt-2">
                                        {Number(product.stock) > 0
                                            ? "In Stock"
                                            : "Out of Stock"}
                                    </p>

                                </Link>

                            ))}

                        </div>

                    ) : (

                        <div className="text-center py-24">

                            <ShoppingBag
                                size={45}
                                className="mx-auto mb-5 text-gray-300"
                            />

                            <h3 className="text-xl font-serif mb-3">
                                No Products Found
                            </h3>

                            <p className="text-gray-500 text-sm">
                                Try another search or category.
                            </p>

                        </div>

                    )

                )}

            </section>

        </main>
    );
}

export default Products;
