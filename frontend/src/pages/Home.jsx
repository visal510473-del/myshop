
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import api from "../services/api";

function Home() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const response = await api.get("/products");

            const data = response.data;

            setProducts(
                Array.isArray(data)
                    ? data
                    : data.data || data.products || []
            );

        } catch (error) {
            console.error("Cannot load products:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <main>

            {/* Hero Section */}
            <section className="relative bg-[#f4f3f0]">

                <div className="max-w-7xl mx-auto grid md:grid-cols-2 items-center min-h-[580px]">

                    <div className="px-8 lg:px-16 py-20">

                        <p className="text-xs tracking-[5px] text-gray-500 mb-7">
                            NEW COLLECTION 2026
                        </p>

                        <h1 className="text-5xl md:text-7xl font-serif leading-tight mb-7">
                            Style Is
                            <br />
                            A Statement.
                        </h1>

                        <p className="text-gray-600 leading-7 max-w-md mb-9">
                            Discover timeless fashion pieces designed
                            for confidence, simplicity and everyday elegance.
                        </p>

                        <Link
                            to="/products"
                            className="inline-flex items-center gap-4 bg-white text-blue px-9 py-4 text-xs tracking-[2px] hover:bg-gray-800 transition"
                        >
                            SHOP COLLECTION
                            <ArrowRight size={17} />
                        </Link>

                    </div>

                    <div className="h-full min-h-[400px] overflow-hidden">

                        <img
                            src="https://zand.sgp1.cdn.digitaloceanspaces.com/catalog/products/2026-09/21226072100/STU_6211.jpg"
                            alt="Fashion collection"
                            className="w-full h-full min-h-[400px] object-cover"
                        />

                    </div>

                </div>

            </section>


            {/* Featured Products */}
            <section className="max-w-7xl mx-auto px-5 lg:px-10 py-24">

                <div className="flex justify-between items-end mb-12">

                    <div>
                        <p className="text-xs tracking-[4px] text-gray-400 mb-3">
                            SELECTED FOR YOU
                        </p>

                        <h2 className="text-4xl font-serif">
                            Featured Products
                        </h2>
                    </div>

                    <Link
                        to="/products"
                        className="hidden md:flex items-center gap-2 text-sm border-b border-blue pb-2"
                    >
                        VIEW ALL
                        <ArrowRight size={16} />
                    </Link>

                </div>


                {loading ? (
                    <p className="text-center py-20 text-gray-500">
                        Loading products...
                    </p>
                ) : products.length === 0 ? (
                    <p className="text-center py-20 text-gray-500">
                        No products available yet.
                    </p>
                ) : (

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 lg:gap-7">

                        {products.slice(0, 8).map((product) => (

                            <Link
                                to={`/product/${product.id}`}
                                key={product.id}
                                className="group"
                            >

                                <div className="bg-[#f5f5f5] aspect-[3/4] overflow-hidden mb-4">

                                    <img
                                        src={
                                            product.image ||
                                            "https://placehold.co/600x800?text=MyShop"
                                        }
                                        alt={product.name}
                                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                                    />

                                </div>

                                <h3 className="text-sm font-medium mb-2">
                                    {product.name}
                                </h3>

                                <p className="text-sm text-gray-500">
                                    ${Number(product.price).toFixed(2)}
                                </p>

                            </Link>

                        ))}

                    </div>

                )}

                <div className="text-center mt-12 md:hidden">
                    <Link
                        to="/products"
                        className="inline-block bg-white text-blue px-8 py-4 text-xs tracking-widest"
                    >
                        VIEW ALL PRODUCTS
                    </Link>
                </div>

            </section>


        
         

        </main>
    );
}

export default Home;
