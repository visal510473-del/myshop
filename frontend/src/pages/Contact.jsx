import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, Send } from "lucide-react";

export default function Contact() {
    const [form, setForm] = useState({
        name: "",
        email: "",
        message: "",
    });

    const [sent, setSent] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();

        // Demo only: this does not send or save the message.
        setSent(true);
        setForm({ name: "", email: "", message: "" });
    };

    return (
        <div className="min-h-screen bg-white">
            <div className="mx-auto max-w-6xl px-6 py-16">

                {/* Page Heading */}
                <div className="mb-12 text-center">
                    <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-orange-500">
                        MYSHOP
                    </p>

                    <h1 className="text-4xl font-bold text-gray-900">
                        Contact Us
                    </h1>

                    <p className="mx-auto mt-4 max-w-xl text-gray-500">
                        Have a question? We would love to hear from you.
                        Send us a message and we will get back to you.
                    </p>
                </div>

                <div className="grid gap-12 md:grid-cols-2">

                    {/* Contact Information */}
                    <div>
                        <h2 className="mb-6 text-2xl font-bold text-gray-900">
                            Get in Touch
                        </h2>

                        <p className="mb-8 leading-7 text-gray-500">
                            If you have any questions about our products,
                            orders or services, feel free to contact us.
                            Our team is happy to help.
                        </p>

                        <div className="space-y-7">
                            <div className="flex items-center gap-4">
                                <div className="rounded-lg bg-orange-50 p-3 text-orange-500">
                                    <MapPin size={22} />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900">
                                        Address
                                    </h3>
                                    <p className="text-sm text-gray-500">
                                        Cambodia
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                <div className="rounded-lg bg-orange-50 p-3 text-orange-500">
                                    <Phone size={22} />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900">
                                        Phone
                                    </h3>
                                    <p className="text-sm text-gray-500">
                                        +855 12 345 678 
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                <div className="rounded-lg bg-orange-50 p-3 text-orange-500">
                                    <Mail size={22} />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900">
                                        Email
                                    </h3>
                                    <p className="text-sm text-gray-500">
                                        support@myshop.com
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Contact Form */}
                    <div className="rounded-xl border border-gray-100 p-7 shadow-sm">
                        <h2 className="mb-6 text-2xl font-bold text-gray-900">
                            Send a Message
                        </h2>

                        {sent && (
                            <p className="mb-5 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                                Your message was submitted in this demo.
                                It has not been sent to our team.
                            </p>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Your Name
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={form.name}
                                    onChange={(e) =>
                                        setForm({ ...form, name: e.target.value })
                                    }
                                    placeholder="Enter your name"
                                    className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-orange-500"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={form.email}
                                    onChange={(e) =>
                                        setForm({ ...form, email: e.target.value })
                                    }
                                    placeholder="Enter your email"
                                    className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-orange-500"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Message
                                </label>
                                <textarea
                                    required
                                    rows="5"
                                    value={form.message}
                                    onChange={(e) =>
                                        setForm({ ...form, message: e.target.value })
                                    }
                                    placeholder="Write your message..."
                                    className="w-full resize-none rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-orange-500"
                                />
                            </div>

                            <button
                                type="submit"
                                className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-500 py-3 font-semibold text-white transition hover:bg-orange-600"
                            >
                                Send Message
                                <Send size={18} />
                            </button>
                        </form>
                    </div>
                </div>

                {/* Back to Shopping */}
                <div className="mt-14 text-center">
                    <Link
                        to="/products"
                        className="font-semibold text-orange-500 hover:text-orange-600"
                    >
                        Continue Shopping →
                    </Link>
                </div>
            </div>
        </div>
    );
}