
import { Link } from "react-router-dom";
import {
    ArrowRight,
    Heart,
    Award,
    Truck,
    ShieldCheck,
    Users,
    Target,
    Eye,
    ShoppingBag,
} from "lucide-react";

function About() {
    const features = [
        {
            icon: <Award size={28} />,
            title: "Quality Products",
            description:
                "We carefully select products to bring you quality, comfort, and style.",
        },
        {
            icon: <Truck size={28} />,
            title: "Fast Delivery",
            description:
                "We aim to make your shopping experience simple and convenient.",
        },
        {
            icon: <ShieldCheck size={28} />,
            title: "Secure Shopping",
            description:
                "Your shopping experience and personal information matter to us.",
        },
        {
            icon: <Heart size={28} />,
            title: "Customer First",
            description:
                "Our goal is to make every customer feel valued and appreciated.",
        },
    ];

    return (
        <main className="bg-white text-gray-900">

            {/* =========================
                HERO SECTION
            ========================= */}

            <section className="relative bg-[#f5f5f3] overflow-hidden">

                <div className="max-w-7xl mx-auto px-5 lg:px-10 py-24 md:py-32 text-center">

                    <p className="text-xs tracking-[6px] text-gray-500 mb-5">
                        GET TO KNOW US
                    </p>

                    <h1 className="text-5xl md:text-7xl font-serif mb-6">
                        About MyShop
                    </h1>

                    <p className="max-w-2xl mx-auto text-gray-500 leading-8">
                        Discover a shopping experience where style,
                        quality, and simplicity come together.
                        We believe everyone deserves to express
                        their own personal style.
                    </p>

                    <Link
                        to="/products"
                        className="inline-flex items-center gap-3 mt-9 bg-white text-black px-8 py-4 text-sm tracking-wider hover:bg-gray-800 transition"
                    >
                        EXPLORE COLLECTION
                        <ArrowRight size={18} />
                    </Link>

                </div>

            </section>

            {/* =========================
                OUR STORY
            ========================= */}

            <section className="max-w-7xl mx-auto px-5 lg:px-10 py-20 md:py-28">

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20 items-center">

                    {/* IMAGE */}

                    <div className="relative">

                        <img
                            src="https://zand.sgp1.cdn.digitaloceanspaces.com/cache/catalog/products/2026-11/21226071974/STU_8465-cr-450x672.jpg"
                            alt="MyShop fashion store"
                            className="w-full h-[420px] md:h-[550px] object-cover"
                        />

                        <div className="absolute -bottom-5 -right-5 bg-black text-white p-6 hidden md:block">
                            <p className="text-xs tracking-[3px]">
                                MYSHOP
                            </p>
                            <p className="font-serif text-2xl mt-2">
                                YOUR STYLE
                            </p>
                        </div>

                    </div>

                    {/* CONTENT */}

                    <div>

                        <p className="text-xs tracking-[5px] text-gray-400 mb-5">
                            OUR STORY
                        </p>

                        <h2 className="text-4xl md:text-5xl font-serif leading-tight mb-7">
                            Style That Makes You Feel Confident.
                        </h2>

                        <p className="text-gray-500 leading-8 mb-5">
                            Welcome to MYSHOP, your personal destination
                            for fashion and everyday essentials.
                            We created this online shop to make discovering
                            your favorite styles easier and more enjoyable.
                        </p>

                        <p className="text-gray-500 leading-8 mb-8">
                            From clothing to shoes and accessories,
                            our collection is designed to give customers
                            more choices and help them express their
                            individual personality.
                        </p>

                        <Link
                            to="/products"
                            className="inline-flex items-center gap-3 border-b border-black pb-2 text-sm font-semibold hover:gap-5 transition-all"
                        >
                            Discover Our Products
                            <ArrowRight size={17} />
                        </Link>

                    </div>

                </div>

            </section>

            {/* =========================
                MISSION & VISION
            ========================= */}

            <section className="bg-[#f8f8f6] py-20 md:py-24">

                <div className="max-w-7xl mx-auto px-5 lg:px-10">

                    <div className="text-center mb-14">

                        <p className="text-xs tracking-[5px] text-gray-400 mb-4">
                            WHAT WE BELIEVE
                        </p>

                        <h2 className="text-4xl md:text-5xl font-serif">
                            Our Purpose
                        </h2>

                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-7">

                        {/* MISSION */}

                        <div className="bg-white p-9 md:p-12">

                            <div className="bg-gray-100 w-14 h-14 flex items-center justify-center mb-7">
                                <Target size={27} />
                            </div>

                            <h3 className="text-2xl font-serif mb-5">
                                Our Mission
                            </h3>

                            <p className="text-gray-500 leading-8">
                                To provide customers with a convenient
                                online shopping experience, quality
                                products, and fashionable choices
                                that suit different lifestyles.
                            </p>

                        </div>

                        {/* VISION */}

                        <div className="bg-white p-9 md:p-12">

                            <div className="bg-gray-100 w-14 h-14 flex items-center justify-center mb-7">
                                <Eye size={27} />
                            </div>

                            <h3 className="text-2xl font-serif mb-5">
                                Our Vision
                            </h3>

                            <p className="text-gray-500 leading-8">
                                To become a trusted online fashion
                                destination where customers can
                                discover their favorite products
                                and enjoy shopping with confidence.
                            </p>

                        </div>

                    </div>

                </div>

            </section>

            {/* =========================
                WHY CHOOSE US
            ========================= */}

            <section className="max-w-7xl mx-auto px-5 lg:px-10 py-20 md:py-28">

                <div className="text-center mb-14">

                    <p className="text-xs tracking-[5px] text-gray-400 mb-4">
                        THE MYSHOP DIFFERENCE
                    </p>

                    <h2 className="text-4xl md:text-5xl font-serif mb-5">
                        Why Choose Us
                    </h2>

                    <p className="text-sm text-gray-500 max-w-xl mx-auto leading-7">
                        We want to make your online shopping experience
                        easy, enjoyable, and convenient.
                    </p>

                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">

                    {features.map((feature, index) => (

                        <div
                            key={index}
                            className="text-center p-7 border border-gray-100 hover:border-gray-300 transition"
                        >

                            <div className="flex justify-center mb-6">
                                {feature.icon}
                            </div>

                            <h3 className="font-semibold mb-3">
                                {feature.title}
                            </h3>

                            <p className="text-sm text-gray-500 leading-7">
                                {feature.description}
                            </p>

                        </div>

                    ))}

                </div>

            </section>

            {/* =========================
                FINAL CTA
            ========================= */}

            

        </main>
    );
}

export default About;
