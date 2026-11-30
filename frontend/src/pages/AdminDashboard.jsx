
import { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    LayoutDashboard,
    Package,
    ShoppingCart,
    Users,
    DollarSign,
    TrendingUp,
    Clock,
    CheckCircle,
    XCircle,
    RefreshCw,
    LogOut,
    Menu,
    X,
    Eye,
    ArrowUpRight,
    UserRound,
    Boxes,
    CalendarDays,
    AlertTriangle,
} from "lucide-react";

import api from "../services/api";

import AdminProducts from "./AdminProducts";
import AdminOrders from "./AdminOrders";
import AdminUsers from "./AdminUsers";

function AdminDashboard() {
    const navigate = useNavigate();

    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const [activePage, setActivePage] = useState("dashboard");

    // Current User
    let currentUser = {};

    try {
        currentUser = JSON.parse(
            localStorage.getItem("user") || "{}"
        );
    } catch {
        currentUser = {};
    }

    // Admin Authentication
    useEffect(() => {
        const token = localStorage.getItem("token");

        let user = null;

        try {
            user = JSON.parse(localStorage.getItem("user"));
        } catch {
            user = null;
        }

        if (!token || !user || user.role !== "admin") {
            navigate("/login");
        }
    }, [navigate]);

    // Fetch Dashboard Data
    const fetchDashboard = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/admin/dashboard");

            if (response.data.success) {
                setDashboard(response.data);
            } else {
                setError("Unable to load dashboard data.");
            }
        } catch (err) {
            console.error(
                "Dashboard Error:",
                err.response?.data || err
            );

            setError(
                err.response?.data?.message ||
                "Failed to connect to server."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDashboard();
    }, [fetchDashboard]);

    // Logout
    const handleLogout = async () => {
        try {
            await api.post("/logout");
        } catch (error) {
            console.error("Logout error:", error);
        } finally {
            localStorage.removeItem("token");
            localStorage.removeItem("user");

            window.dispatchEvent(new Event("authChanged"));

            navigate("/login");
        }
    };

    // Change Menu
    const handleMenuChange = (page) => {
        setActivePage(page);
        setSidebarOpen(false);
    };

    // Dashboard Data
    const statistics = dashboard?.statistics || {};
    const orderStatus = dashboard?.orders_status || {};

    const recentOrders = dashboard?.recent_orders || [];
    const buyers = dashboard?.buyers || [];
    const bestSelling = dashboard?.best_selling_products || [];
    const lowStock = dashboard?.low_stock_products || [];
    const registeredUsers = dashboard?.registered_users || [];

    // Currency Format
    const formatMoney = (value) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
        }).format(Number(value || 0));
    };

    // Date Format
    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    // Order Status Style
    const getStatusStyle = (status) => {
        const styles = {
            pending: "bg-amber-50 text-amber-700",
            processing: "bg-blue-50 text-blue-700",
            completed: "bg-emerald-50 text-emerald-700",
            cancelled: "bg-red-50 text-red-700",
        };

        return styles[status] || "bg-gray-100 text-gray-600";
    };

    // Page Titles
    const pageTitles = {
        dashboard: {
            title: "Dashboard",
            subtitle: "Overview of your online store",
        },
        products: {
            title: "Product Management",
            subtitle: "Manage your store products",
        },
        orders: {
            title: "Order Management",
            subtitle: "Manage customer orders",
        },
        customers: {
            title: "Customer Management",
            subtitle: "Manage registered customers",
        },
    };

    const currentPage = pageTitles[activePage];

    // Loading
    if (loading && !dashboard) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <RefreshCw
                        size={35}
                        className="animate-spin mx-auto text-gray-700"
                    />

                    <p className="mt-4 text-gray-500">
                        Loading Dashboard...
                    </p>
                </div>
            </div>
        );
    }

    // Menu Button
    const MenuButton = ({ page, icon, label }) => {
        const active = activePage === page;

        return (
            <button
                onClick={() => handleMenuChange(page)}
                className={`
                    w-full flex items-center gap-3 px-4 py-3 rounded-xl
                    transition
                    ${
                        active
                            ? "bg-black text-white"
                            : "text-gray-600 hover:bg-gray-100"
                    }
                `}
            >
                {icon}

                <span className="text-sm font-medium">
                    {label}
                </span>
            </button>
        );
    };

    return (
        <div className="min-h-screen bg-[#f7f8fa] flex">

            {/* Mobile Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/40 z-40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`
                    fixed lg:sticky top-0 left-0 z-50
                    w-64 h-screen bg-white border-r border-gray-200
                    flex flex-col transition-transform duration-300
                    ${
                        sidebarOpen
                            ? "translate-x-0"
                            : "-translate-x-full"
                    }
                    lg:translate-x-0
                `}
            >

                {/* Logo */}
                <div className="h-20 px-7 flex items-center justify-between border-b border-gray-100">

                    <Link
                        to="/"
                        className="text-2xl font-serif font-bold tracking-widest"
                    >
                        MYSHOP<span className="text-gray-400">.</span>
                    </Link>

                    <button
                        onClick={() => setSidebarOpen(false)}
                        className="lg:hidden text-gray-500"
                    >
                        <X size={22} />
                    </button>

                </div>

                {/* Navigation */}
                <div className="px-4 py-7 flex-1">

                    <p className="text-[11px] font-bold text-gray-400 tracking-widest px-3 mb-4">
                        MAIN MENU
                    </p>

                    <nav className="space-y-2">

                        <MenuButton
                            page="dashboard"
                            icon={<LayoutDashboard size={19} />}
                            label="Dashboard"
                        />

                        <MenuButton
                            page="products"
                            icon={<Package size={19} />}
                            label="Products"
                        />

                        <MenuButton
                            page="orders"
                            icon={<ShoppingCart size={19} />}
                            label="Orders"
                        />

                        <MenuButton
                            page="customers"
                            icon={<Users size={19} />}
                            label="Customers"
                        />

                    </nav>

                    <p className="text-[11px] font-bold text-gray-400 tracking-widest px-3 mt-10 mb-4">
                        STORE
                    </p>

                    <nav className="space-y-2">

                        <Link
                            to="/"
                            className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-100 transition"
                        >
                            <Eye size={19} />

                            <span className="text-sm font-medium">
                                View Store
                            </span>

                            <ArrowUpRight
                                size={15}
                                className="ml-auto"
                            />
                        </Link>

                    </nav>

                </div>

                {/* Sidebar Bottom */}
                <div className="p-4 border-t border-gray-100">

                    <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50">

                        <div className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center">
                            <UserRound size={19} />
                        </div>

                        <div className="flex-1 min-w-0">

                            <p className="text-sm font-semibold text-gray-800 truncate">
                                {currentUser.name || "Admin"}
                            </p>

                            <p className="text-xs text-gray-400">
                                Administrator
                            </p>

                        </div>

                        <button
                            onClick={handleLogout}
                            title="Logout"
                            className="text-gray-400 hover:text-red-500"
                        >
                            <LogOut size={18} />
                        </button>

                    </div>

                </div>

            </aside>

            {/* Main Content */}
            <main className="flex-1 min-w-0">

                {/* Header */}
                <header className="h-20 bg-white border-b border-gray-200 px-5 md:px-8 flex items-center justify-between sticky top-0 z-30">

                    <div className="flex items-center gap-3">

                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden text-gray-600"
                        >
                            <Menu size={23} />
                        </button>

                        <div>

                            <h1 className="text-xl md:text-2xl font-bold text-gray-900">
                                {currentPage.title}
                            </h1>

                            <p className="hidden sm:block text-xs text-gray-400 mt-1">
                                {currentPage.subtitle}
                            </p>

                        </div>

                    </div>

                    {/* Header Right - No Notification */}
                    <div className="flex items-center gap-3">

                        <div className="hidden sm:flex items-center gap-2 text-xs text-gray-500 bg-gray-50 px-3 py-2 rounded-lg">
                            <CalendarDays size={15} />

                            {new Date().toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                            })}
                        </div>

                        {activePage === "dashboard" && (
                            <button
                                onClick={fetchDashboard}
                                disabled={loading}
                                className="flex items-center gap-2 bg-black text-white px-4 py-2.5 rounded-lg text-sm hover:bg-gray-800 transition disabled:opacity-50"
                            >
                                <RefreshCw
                                    size={15}
                                    className={
                                        loading ? "animate-spin" : ""
                                    }
                                />

                                <span className="hidden sm:block">
                                    Refresh
                                </span>
                            </button>
                        )}

                    </div>

                </header>

                {/* Page Content */}
                <div className="p-5 md:p-8 max-w-[1600px] mx-auto">

                    {/* DASHBOARD OVERVIEW */}
                    {activePage === "dashboard" && (
                        <>

                            {/* Error Message */}
                            {error && (
                                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
                                    {error}

                                    <button
                                        onClick={fetchDashboard}
                                        className="ml-3 underline font-semibold"
                                    >
                                        Try Again
                                    </button>
                                </div>
                            )}

                            {/* Welcome */}
                            <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-3">

                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900">
                                        Welcome back, Admin 👋
                                    </h2>

                                    <p className="text-sm text-gray-500 mt-1">
                                        Here's what's happening with your store today.
                                    </p>
                                </div>

                                <button
                                    onClick={() => handleMenuChange("products")}
                                    className="inline-flex items-center justify-center gap-2 bg-white border border-gray-200 px-4 py-2.5 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
                                >
                                    <Package size={17} />
                                    Manage Products
                                </button>

                            </div>

                            {/* Statistics Cards */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">

                                <StatCard
                                    title="Total Revenue"
                                    value={formatMoney(statistics.total_revenue)}
                                    icon={<DollarSign size={21} />}
                                    color="bg-emerald-50 text-emerald-600"
                                    description="From completed orders"
                                />

                                <StatCard
                                    title="Total Orders"
                                    value={statistics.total_orders ?? 0}
                                    icon={<ShoppingCart size={21} />}
                                    color="bg-blue-50 text-blue-600"
                                    description="All customer orders"
                                />

                                <StatCard
                                    title="Total Products"
                                    value={statistics.total_products ?? 0}
                                    icon={<Package size={21} />}
                                    color="bg-violet-50 text-violet-600"
                                    description="Products in your store"
                                />

                                <StatCard
                                    title="Total Customers"
                                    value={statistics.total_users ?? 0}
                                    icon={<Users size={21} />}
                                    color="bg-orange-50 text-orange-600"
                                    description="Registered customers"
                                />

                            </div>

                            {/* Secondary Statistics */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 mb-8">

                                <SmallStat
                                    title="Categories"
                                    value={statistics.total_categories ?? 0}
                                    icon={<Boxes size={19} />}
                                />

                                <SmallStat
                                    title="Registered Buyers"
                                    value={statistics.total_buyers ?? buyers.length}
                                    icon={<UserRound size={19} />}
                                />

                                <SmallStat
                                    title="Low Stock Products"
                                    value={
                                        Array.isArray(lowStock)
                                            ? lowStock.length
                                            : lowStock.total ?? 0
                                    }
                                    icon={<AlertTriangle size={19} />}
                                />

                            </div>

                            {/* Orders Overview */}
                            <section className="bg-white border border-gray-200 rounded-2xl p-5 md:p-6 mb-8">

                                <div className="flex items-center justify-between mb-6">

                                    <div>
                                        <h3 className="font-bold text-gray-900">
                                            Orders Overview
                                        </h3>

                                        <p className="text-xs text-gray-400 mt-1">
                                            Order status summary
                                        </p>
                                    </div>

                                    <ShoppingCart
                                        size={20}
                                        className="text-gray-400"
                                    />

                                </div>

                                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

                                    <OrderStatus
                                        title="Pending"
                                        value={orderStatus.pending ?? 0}
                                        icon={<Clock size={19} />}
                                        color="text-amber-600 bg-amber-50"
                                    />

                                    <OrderStatus
                                        title="Processing"
                                        value={orderStatus.processing ?? 0}
                                        icon={<RefreshCw size={19} />}
                                        color="text-blue-600 bg-blue-50"
                                    />

                                    <OrderStatus
                                        title="Completed"
                                        value={orderStatus.completed ?? 0}
                                        icon={<CheckCircle size={19} />}
                                        color="text-emerald-600 bg-emerald-50"
                                    />

                                    <OrderStatus
                                        title="Cancelled"
                                        value={orderStatus.cancelled ?? 0}
                                        icon={<XCircle size={19} />}
                                        color="text-red-600 bg-red-50"
                                    />

                                </div>

                            </section>

                            {/* Recent Orders */}
                            <section className="bg-white border border-gray-200 rounded-2xl mb-8 overflow-hidden">

                                <div className="p-5 md:p-6 flex items-center justify-between border-b border-gray-100">

                                    <div>
                                        <h3 className="font-bold text-gray-900">
                                            Recent Orders
                                        </h3>

                                        <p className="text-xs text-gray-400 mt-1">
                                            Latest customer transactions
                                        </p>
                                    </div>

                                    <button
                                        onClick={() => handleMenuChange("orders")}
                                        className="text-xs font-semibold text-gray-600 hover:text-black flex items-center gap-1"
                                    >
                                        View All
                                        <ArrowUpRight size={14} />
                                    </button>

                                </div>

                                <div className="overflow-x-auto">

                                    <table className="w-full text-sm text-left">

                                        <thead className="bg-gray-50 text-gray-500 text-xs">
                                            <tr>
                                                <th className="px-6 py-4">Order ID</th>
                                                <th className="px-6 py-4">Customer</th>
                                                <th className="px-6 py-4">Date</th>
                                                <th className="px-6 py-4">Total</th>
                                                <th className="px-6 py-4">Status</th>
                                            </tr>
                                        </thead>

                                        <tbody className="divide-y divide-gray-100">

                                            {recentOrders.length > 0 ? (
                                                recentOrders.map((order) => (
                                                    <tr
                                                        key={order.id}
                                                        className="hover:bg-gray-50 transition"
                                                    >

                                                        <td className="px-6 py-4 font-semibold text-gray-800">
                                                            #{order.id}
                                                        </td>

                                                        <td className="px-6 py-4">
                                                            <p className="font-medium text-gray-800">
                                                                {order.user?.name || order.customer_name || "Customer"}
                                                            </p>

                                                            <p className="text-xs text-gray-400">
                                                                {order.user?.email || ""}
                                                            </p>
                                                        </td>

                                                        <td className="px-6 py-4 text-gray-500">
                                                            {formatDate(order.created_at)}
                                                        </td>

                                                        <td className="px-6 py-4 font-semibold text-gray-800">
                                                            {formatMoney(order.total)}
                                                        </td>

                                                        <td className="px-6 py-4">
                                                            <span
                                                                className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize ${getStatusStyle(order.status)}`}
                                                            >
                                                                {order.status}
                                                            </span>
                                                        </td>

                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td
                                                        colSpan="5"
                                                        className="text-center py-10 text-gray-400"
                                                    >
                                                        No orders found.
                                                    </td>
                                                </tr>
                                            )}

                                        </tbody>

                                    </table>

                                </div>

                            </section>

                            {/* Best Selling + Low Stock */}
                            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">

                                {/* Best Selling Products */}
                                <section className="bg-white border border-gray-200 rounded-2xl overflow-hidden">

                                    <div className="p-5 md:p-6 border-b border-gray-100">
                                        <h3 className="font-bold text-gray-900">
                                            Best Selling Products
                                        </h3>

                                        <p className="text-xs text-gray-400 mt-1">
                                            Top performing products
                                        </p>
                                    </div>

                                    <div className="divide-y divide-gray-100">

                                        {bestSelling.length > 0 ? (
                                            bestSelling.map((product, index) => (
                                                <div
                                                    key={product.id || index}
                                                    className="flex items-center justify-between p-5 hover:bg-gray-50"
                                                >

                                                    <div className="flex items-center gap-3">

                                                        <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-500 font-bold">
                                                            {index + 1}
                                                        </div>

                                                        <div>
                                                            <p className="text-sm font-semibold text-gray-800">
                                                                {product.name}
                                                            </p>

                                                            <p className="text-xs text-gray-400 mt-1">
                                                                {product.total_sold ?? product.total_quantity ?? 0} sold
                                                            </p>
                                                        </div>

                                                    </div>

                                                    <TrendingUp
                                                        size={19}
                                                        className="text-emerald-500"
                                                    />

                                                </div>
                                            ))
                                        ) : (
                                            <p className="text-center py-10 text-sm text-gray-400">
                                                No sales data available.
                                            </p>
                                        )}

                                    </div>

                                </section>

                                {/* Low Stock Products */}
                                <section className="bg-white border border-gray-200 rounded-2xl overflow-hidden">

                                    <div className="p-5 md:p-6 border-b border-gray-100 flex items-center justify-between">

                                        <div>
                                            <h3 className="font-bold text-gray-900">
                                                Low Stock Products
                                            </h3>

                                            <p className="text-xs text-gray-400 mt-1">
                                                Products that need restocking
                                            </p>
                                        </div>

                                        <AlertTriangle
                                            size={20}
                                            className="text-amber-500"
                                        />

                                    </div>

                                    <div className="divide-y divide-gray-100">

                                        {Array.isArray(lowStock) && lowStock.length > 0 ? (
                                            lowStock.map((product) => (
                                                <div
                                                    key={product.id}
                                                    className="flex items-center justify-between p-5"
                                                >

                                                    <div>
                                                        <p className="text-sm font-semibold text-gray-800">
                                                            {product.name}
                                                        </p>

                                                        <p className="text-xs text-gray-400 mt-1">
                                                            Stock remaining
                                                        </p>
                                                    </div>

                                                    <span className="bg-red-50 text-red-600 px-3 py-1.5 rounded-full text-xs font-bold">
                                                        {product.stock} left
                                                    </span>

                                                </div>
                                            ))
                                        ) : (
                                            <p className="text-center py-10 text-sm text-gray-400">
                                                No low stock products.
                                            </p>
                                        )}

                                    </div>

                                </section>

                            </div>

                            {/* Buyers + Registered Users */}
                            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

                                {/* Buyers */}
                                <section className="bg-white border border-gray-200 rounded-2xl overflow-hidden">

                                    <div className="p-5 md:p-6 border-b border-gray-100">
                                        <h3 className="font-bold text-gray-900">
                                            Registered Buyers
                                        </h3>

                                        <p className="text-xs text-gray-400 mt-1">
                                            Customers who have placed orders
                                        </p>
                                    </div>

                                    <div className="overflow-x-auto">

                                        <table className="w-full text-sm text-left">

                                            <thead className="bg-gray-50 text-xs text-gray-500">
                                                <tr>
                                                    <th className="px-5 py-3">Name</th>
                                                    <th className="px-5 py-3">Email</th>
                                                    <th className="px-5 py-3">Orders</th>
                                                </tr>
                                            </thead>

                                            <tbody className="divide-y divide-gray-100">

                                                {buyers.length > 0 ? (
                                                    buyers.map((buyer) => (
                                                        <tr key={buyer.id}>

                                                            <td className="px-5 py-4 font-medium text-gray-800">
                                                                {buyer.name}
                                                            </td>

                                                            <td className="px-5 py-4 text-gray-500">
                                                                {buyer.email}
                                                            </td>

                                                            <td className="px-5 py-4">
                                                                {buyer.orders_count ?? buyer.orders?.length ?? 0}
                                                            </td>

                                                        </tr>
                                                    ))
                                                ) : (
                                                    <tr>
                                                        <td
                                                            colSpan="3"
                                                            className="text-center py-8 text-gray-400"
                                                        >
                                                            No buyers found.
                                                        </td>
                                                    </tr>
                                                )}

                                            </tbody>

                                        </table>

                                    </div>

                                </section>

                                {/* Registered Users */}
                                <section className="bg-white border border-gray-200 rounded-2xl overflow-hidden">

                                    <div className="p-5 md:p-6 border-b border-gray-100">
                                        <h3 className="font-bold text-gray-900">
                                            New Registered Users
                                        </h3>

                                        <p className="text-xs text-gray-400 mt-1">
                                            Recently joined customers
                                        </p>
                                    </div>

                                    <div className="divide-y divide-gray-100">

                                        {registeredUsers.length > 0 ? (
                                            registeredUsers.map((customer) => (
                                                <div
                                                    key={customer.id}
                                                    className="flex items-center justify-between p-5"
                                                >

                                                    <div className="flex items-center gap-3">

                                                        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
                                                            <UserRound size={18} />
                                                        </div>

                                                        <div>
                                                            <p className="text-sm font-semibold text-gray-800">
                                                                {customer.name}
                                                            </p>

                                                            <p className="text-xs text-gray-400">
                                                                {customer.email}
                                                            </p>
                                                        </div>

                                                    </div>

                                                    <span className="text-xs text-gray-400">
                                                        {formatDate(customer.created_at)}
                                                    </span>

                                                </div>
                                            ))
                                        ) : (
                                            <p className="text-center py-10 text-sm text-gray-400">
                                                No registered users found.
                                            </p>
                                        )}

                                    </div>

                                </section>

                            </div>

                            {/* Footer */}
                            <footer className="text-center text-xs text-gray-400 py-8">
                                © {new Date().getFullYear()} MYSHOP Admin Dashboard. All rights reserved.
                            </footer>

                        </>
                    )}

                    {/* PRODUCTS PAGE */}
                    {activePage === "products" && (
                        <AdminProducts embedded />
                    )}

                    {/* ORDERS PAGE */}
                    {activePage === "orders" && (
                        <AdminOrders embedded />
                    )}

                    {/* CUSTOMERS PAGE */}
                    {activePage === "customers" && (
                        <AdminUsers embedded />
                    )}

                </div>

            </main>

        </div>
    );
}

// Statistics Card
function StatCard({ title, value, icon, color, description }) {
    return (
        <div className="bg-white border border-gray-200 rounded-2xl p-5 hover:shadow-md transition">

            <div className="flex items-center justify-between">

                <p className="text-sm font-medium text-gray-500">
                    {title}
                </p>

                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
                    {icon}
                </div>

            </div>

            <h3 className="text-2xl font-bold text-gray-900 mt-5">
                {value}
            </h3>

            <p className="text-xs text-gray-400 mt-2">
                {description}
            </p>

        </div>
    );
}

// Small Statistics
function SmallStat({ title, value, icon }) {
    return (
        <div className="bg-white border border-gray-200 rounded-2xl p-5 flex items-center gap-4">

            <div className="w-11 h-11 rounded-xl bg-gray-100 text-gray-700 flex items-center justify-center">
                {icon}
            </div>

            <div>
                <p className="text-xs text-gray-500">
                    {title}
                </p>

                <h3 className="text-xl font-bold text-gray-900 mt-1">
                    {value}
                </h3>
            </div>

        </div>
    );
}

// Order Status
function OrderStatus({ title, value, icon, color }) {
    return (
        <div className="bg-gray-50 rounded-xl p-4">

            <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${color}`}>
                {icon}
            </div>

            <h3 className="text-2xl font-bold text-gray-900 mt-4">
                {value}
            </h3>

            <p className="text-xs text-gray-500 mt-1">
                {title}
            </p>

        </div>
    );
}

export default AdminDashboard;
