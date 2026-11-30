
import { Link } from "react-router-dom";

function Footer() {
    return (
        <footer className="bg-[#111111] text-white mt-10">

            <div className="max-w-7xl mx-auto px-6 lg:px-10 py-14">

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

                    {/* Brand */}
                    <div>
                        <h2 className="text-3xl font-serif font-bold tracking-widest mb-5">
                            MYSHOP
                        </h2>

                        <p className="text-gray-400 text-sm leading-7">
                            Timeless fashion. Everyday elegance.
                            Discover your own style with MYSHOP.
                        </p>
                    </div>

                    {/* Explore */}
                    <div>
                        <h3 className="font-semibold mb-5">EXPLORE</h3>

                        <ul className="space-y-3 text-sm text-gray-400">
                            <li><Link to="/" className="hover:text-white">Home</Link></li>
                            <li><Link to="/products" className="hover:text-white">Shop</Link></li>
                        </ul>
                    </div>

                    {/* Customer Service */}
                    <div>
                        <h3 className="font-semibold mb-5">CUSTOMER SERVICE</h3>

                        <ul className="space-y-3 text-sm text-gray-400">
                            <li><Link to="/cart" className="hover:text-white">Shopping Cart</Link></li>
                            <li><Link to="/orders" className="hover:text-white">My Orders</Link></li>
                            <li><Link to="/login" className="hover:text-white">My Account</Link></li>
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h3 className="font-semibold mb-5">CONTACT</h3>

                        <ul className="space-y-3 text-sm text-gray-400">
                            <li>Phnom Penh, Cambodia</li>
                            <li>myshop@gmail.com</li>
                            <li>+855 12 345 678</li>
                        </ul>
                    </div>

                </div>

                {/* Copyright */}
                <div className="border-t border-gray-800 mt-12 pt-6 text-center">
                    <p className="text-xs text-gray-500">
                        © {new Date().getFullYear()} MYSHOP. All Rights Reserved.
                    </p>
                </div>

            </div>

        </footer>
    );
}

export default Footer;
