
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { UserRound, Mail, Lock } from "lucide-react";
import api from "../services/api";

function Auth() {
    const [isLogin, setIsLogin] = useState(true);

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        password_confirmation: "",
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    // Handle Input
    const handleChange = (e) => {
        setForm((previous) => ({
            ...previous,
            [e.target.name]: e.target.value,
        }));
    };

    // Login / Register
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            const endpoint = isLogin ? "/login" : "/register";

            const payload = isLogin
                ? {
                    name: form.name.trim(),
                    password: form.password,
                }
                : {
                    name: form.name.trim(),
                    email: form.email.trim(),
                    password: form.password,
                    password_confirmation:
                        form.password_confirmation,
                };

            const response = await api.post(endpoint, payload);

            if (!response.data.token || !response.data.user) {
                throw new Error("Invalid authentication response.");
            }

            // Save Token
            localStorage.setItem(
                "token",
                response.data.token
            );

            // Save User
            localStorage.setItem(
                "user",
                JSON.stringify(response.data.user)
            );

            // Notify Navbar
            window.dispatchEvent(
                new Event("authChanged")
            );

            window.dispatchEvent(
                new Event("cartUpdated")
            );

            alert(
                isLogin
                    ? "Login successful!"
                    : "Register successful!"
            );

            navigate("/");

        } catch (err) {
            console.error(
                "AUTH ERROR:",
                err.response?.data || err.message
            );

            const data = err.response?.data;

            if (data?.errors) {
                const messages = Object.values(data.errors).flat();
                setError(messages.join(" "));
            } else {
                setError(
                    data?.message ||
                    err.message ||
                    "Something went wrong."
                );
            }

        } finally {
            setLoading(false);
        }
    };

    // Switch Login / Register
    const switchMode = () => {
        setIsLogin(!isLogin);
        setError("");

        setForm({
            name: "",
            email: "",
            password: "",
            password_confirmation: "",
        });
    };

    return (
        <main className="min-h-screen bg-[#f8f8f6] flex items-center justify-center px-5 py-16">

            <div className="w-full max-w-md bg-white border border-gray-200 p-7 sm:p-10">

                {/* LOGO */}
                <div className="text-center mb-8">

                    <Link
                        to="/"
                        className="text-3xl font-serif tracking-[5px]"
                    >
                        MYSHOP
                    </Link>

                    <p className="text-xs tracking-[4px] text-gray-400 mt-4">
                        YOUR PERSONAL STYLE
                    </p>

                </div>

                {/* TITLE */}
                <div className="text-center mb-8">

                    <h1 className="text-3xl font-serif mb-3">
                        {isLogin
                            ? "Welcome Back"
                            : "Create Account"}
                    </h1>

                    <p className="text-sm text-gray-500">
                        {isLogin
                            ? "Login to your MyShop account."
                            : "Create your account to start shopping."}
                    </p>

                </div>

                {/* FORM */}
                <form
                    onSubmit={handleSubmit}
                    className="space-y-5"
                >

                    {/* NAME */}
                    <div>

                        <label className="block text-sm font-medium mb-2">
                            Full Name
                        </label>

                        <div className="relative">

                            <UserRound
                                size={18}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                type="text"
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="Enter your full name"
                                required
                                autoComplete="name"
                                className="w-full border border-gray-300 py-3 pl-11 pr-4 outline-none focus:border-black"
                            />

                        </div>

                    </div>

                    {/* EMAIL - REGISTER ONLY */}
                    {!isLogin && (
                        <div>

                            <label className="block text-sm font-medium mb-2">
                                Email Address
                            </label>

                            <div className="relative">

                                <Mail
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                />

                                <input
                                    type="email"
                                    name="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    placeholder="example@email.com"
                                    required
                                    autoComplete="email"
                                    className="w-full border border-gray-300 py-3 pl-11 pr-4 outline-none focus:border-black"
                                />

                            </div>

                        </div>
                    )}

                    {/* PASSWORD */}
                    <div>

                        <label className="block text-sm font-medium mb-2">
                            Password
                        </label>

                        <div className="relative">

                            <Lock
                                size={18}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                type="password"
                                name="password"
                                value={form.password}
                                onChange={handleChange}
                                placeholder="Enter your password"
                                required
                                autoComplete={
                                    isLogin
                                        ? "current-password"
                                        : "new-password"
                                }
                                className="w-full border border-gray-300 py-3 pl-11 pr-4 outline-none focus:border-black"
                            />

                        </div>

                    </div>

                    {/* CONFIRM PASSWORD - REGISTER ONLY */}
                    {!isLogin && (
                        <div>

                            <label className="block text-sm font-medium mb-2">
                                Confirm Password
                            </label>

                            <div className="relative">

                                <Lock
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                />

                                <input
                                    type="password"
                                    name="password_confirmation"
                                    value={form.password_confirmation}
                                    onChange={handleChange}
                                    placeholder="Confirm your password"
                                    required
                                    autoComplete="new-password"
                                    className="w-full border border-gray-300 py-3 pl-11 pr-4 outline-none focus:border-black"
                                />

                            </div>

                        </div>
                    )}

                    {/* ERROR */}
                    {error && (
                        <div className="bg-red-50 border border-red-200 p-3">
                            <p className="text-sm text-red-600">
                                {error}
                            </p>
                        </div>
                    )}

                    {/* SUBMIT BUTTON */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-black text-white py-3.5 hover:bg-gray-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading
                            ? "Please wait..."
                            : isLogin
                                ? "LOGIN"
                                : "CREATE ACCOUNT"}
                    </button>

                </form>

                {/* SWITCH MODE */}
                <div className="text-center mt-8">

                    <p className="text-sm text-gray-500">

                        {isLogin
                            ? "Don't have an account?"
                            : "Already have an account?"}

                        <button
                            type="button"
                            onClick={switchMode}
                            className="ml-2 text-black font-semibold underline underline-offset-4"
                        >
                            {isLogin
                                ? "Register"
                                : "Login"}
                        </button>

                    </p>

                </div>

                {/* BACK TO HOME */}
                <div className="text-center mt-7 pt-6 border-t border-gray-100">

                    <Link
                        to="/"
                        className="text-xs text-gray-400 hover:text-black"
                    >
                        ← Back to Homepage
                    </Link>

                </div>

            </div>

        </main>
    );
}

export default Auth;
