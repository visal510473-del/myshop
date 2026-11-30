
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    ShoppingBag,
    Search,
    Menu,
    X,
    LogOut,
    User,
    LayoutDashboard,
    Package,
} from "lucide-react";

import api from "../services/api";

function Navbar() {
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [cartCount, setCartCount] = useState(0);
    const [mobileMenu, setMobileMenu] = useState(false);

    // Read logged-in user
    const readUser = () => {
        try {
            const savedUser = localStorage.getItem("user");
            return savedUser ? JSON.parse(savedUser) : null;
        } catch {
            return null;
        }
    };

    // Fetch cart quantity from Laravel
    const fetchCartCount = useCallback(async () => {
        if (!localStorage.getItem("token")) {
            setCartCount(0);
            return;
        }

        try {
            const response = await api.get("/cart");
            const data = response.data;

            const items =
                data.items ||
                data.cart ||
                data.data ||
                [];

            const count = Array.isArray(items)
                ? items.reduce(
                    (sum, item) =>
                        sum + Number(item.quantity || 0),
                    0
                )
                : 0;

            setCartCount(count);
        } catch (error) {
            console.error(
                "Fetch Cart Count Error:",
                error.response?.data || error
            );

            if (error.response?.status === 401) {
                setCartCount(0);
            }
        }
    }, []);

    // Listen for login, logout and cart changes
    useEffect(() => {
        const updateAuth = () => {
            const currentUser = readUser();

            setUser(currentUser);

            if (localStorage.getItem("token")) {
                fetchCartCount();
            } else {
                setCartCount(0);
            }
        };

        updateAuth();

        window.addEventListener("authChanged", updateAuth);
        window.addEventListener("cartUpdated", fetchCartCount);
        window.addEventListener("storage", updateAuth);

        return () => {
            window.removeEventListener("authChanged", updateAuth);
            window.removeEventListener("cartUpdated", fetchCartCount);
            window.removeEventListener("storage", updateAuth);
        };
    }, [fetchCartCount]);

    // Logout
    const handleLogout = async () => {
        try {
            await api.post("/logout");
        } catch (error) {
            console.error("Logout Error:", error);
        } finally {
            localStorage.removeItem("token");
            localStorage.removeItem("user");

            setUser(null);
            setCartCount(0);
            setMobileMenu(false);

            window.dispatchEvent(new Event("authChanged"));

            navigate("/login");
        }
    };

    const closeMenu = () => {
        setMobileMenu(false);
    };

    return (
        <header className="sticky top-0 z-50 bg-white border-b border-gray-100">

            <nav className="max-w-7xl mx-auto px-5 lg:px-10 h-20 flex items-center justify-between">

                {/* Logo */}
                <Link
                    to="/"
                    onClick={closeMenu}
                    className="text-2xl font-serif font-bold tracking-[3px]"
                >
                    MYSHOP
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden md:flex items-center gap-9 text-sm">

                    <Link
                        to="/"
                        className="hover:text-gray-500 transition"
                    >
                        Home
                    </Link>

                    <Link
                        to="/products"
                        className="hover:text-gray-500 transition"
                    >
                        Shop
                    </Link>

                    <Link
                        to="/about"
                        className="hover:text-gray-500 transition"
                    >
                        About
                    </Link>

                    <Link
                        to="/contact"
                        className="hover:text-gray-500 transition"
                    >
                        Contact
                    </Link>

                </div>

                {/* Right Actions */}
                <div className="flex items-center gap-5">

                    {/* Search */}
                    <Link
                        to="/products"
                        className="hidden sm:block hover:text-gray-500"
                        title="Search Products"
                    >
                        <Search size={20} />
                    </Link>

                    {/* User Account */}
                    {user ? (
                        <div className="hidden md:flex items-center gap-4">

                            <div className="flex items-center gap-2 text-sm">
                                <User size={17} />

                                <span className="max-w-24 truncate">
                                    {user.name}
                                </span>
                            </div>

                            {/* Admin Navigation */}
                            {user.role === "admin" && (
                                <div className="flex items-center gap-2">

                                    <Link
                                        to="/admin/dashboard"
                                        className="flex items-center gap-1 text-xs border border-black px-3 py-2 hover:bg-black hover:text-white transition"
                                    >
                                        <LayoutDashboard size={14} />
                                        Dashboard
                                    </Link>

                                    <Link
                                        to="/admin/products"
                                        className="flex items-center gap-1 text-xs border border-black px-3 py-2 hover:bg-black hover:text-white transition"
                                    >
                                        <Package size={14} />
                                        Products
                                    </Link>

                                </div>
                            )}

                            {/* Logout */}
                            <button
                                onClick={handleLogout}
                                className="text-gray-500 hover:text-red-600"
                                title="Logout"
                            >
                                <LogOut size={19} />
                            </button>

                        </div>
                    ) : (
                        <Link
                            to="/login"
                            className="hidden md:block text-sm hover:text-gray-500"
                        >
                            Login
                        </Link>
                    )}

                    {/* Cart */}
                    <Link
                        to="/cart"
                        className="relative flex items-center justify-center"
                        title="Shopping Cart"
                    >
                        <ShoppingBag size={22} />

                        {cartCount > 0 && (
                            <span className="absolute -top-2.5 -right-2.5 min-w-5 h-5 px-1 bg-red-600 text-white rounded-full text-[10px] font-bold flex items-center justify-center">
                                {cartCount > 99 ? "99+" : cartCount}
                            </span>
                        )}
                    </Link>

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setMobileMenu(!mobileMenu)}
                        className="md:hidden"
                        aria-label="Toggle menu"
                    >
                        {mobileMenu ? (
                            <X size={23} />
                        ) : (
                            <Menu size={23} />
                        )}
                    </button>

                </div>

            </nav>

            {/* Mobile Menu */}
            {mobileMenu && (
                <div className="md:hidden border-t border-gray-100 bg-white px-6 py-6">

                    <div className="flex flex-col gap-5 text-sm">

                        <Link to="/" onClick={closeMenu}>
                            Home
                        </Link>

                        <Link to="/products" onClick={closeMenu}>
                            Shop
                        </Link>

                        <Link to="/about" onClick={closeMenu}>
                            About
                        </Link>

                        <Link to="/contact" onClick={closeMenu}>
                            Contact
                        </Link>

                        <Link to="/cart" onClick={closeMenu}>
                            Shopping Cart ({cartCount})
                        </Link>

                        {user ? (
                            <>
                                <div className="text-gray-500">
                                    Hello, {user.name}
                                </div>

                                {user.role === "admin" && (
                                    <>
                                        <Link
                                            to="/admin/dashboard"
                                            onClick={closeMenu}
                                            className="flex items-center gap-2"
                                        >
                                            <LayoutDashboard size={17} />
                                            Admin Dashboard
                                        </Link>

                                        <Link
                                            to="/admin/products"
                                            onClick={closeMenu}
                                            className="flex items-center gap-2"
                                        >
                                            <Package size={17} />
                                            Products Management
                                        </Link>
                                    </>
                                )}

                                <button
                                    onClick={handleLogout}
                                    className="text-left text-red-600"
                                >
                                    Logout
                                </button>
                            </>
                        ) : (
                            <Link to="/login" onClick={closeMenu}>
                                Login / Register
                            </Link>
                        )}

                    </div>

                </div>
            )}

        </header>
    );
}

export default Navbar;
