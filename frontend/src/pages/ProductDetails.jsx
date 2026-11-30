
import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ShoppingBag, ArrowLeft } from "lucide-react";
import api from "../services/api";

function ProductDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [product, setProduct] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [selectedSize, setSelectedSize] = useState("");
    const [loading, setLoading] = useState(true);
    const [adding, setAdding] = useState(false);
    const [message, setMessage] = useState("");
    const [isError, setIsError] = useState(false);

    // Detect Product Category
    const categoryName = String(
        product?.category?.name ||
        product?.category ||
        product?.type ||
        ""
    ).toLowerCase();

    const isShoes =
        categoryName.includes("shoe") ||
        categoryName.includes("footwear") ||
        categoryName.includes("sneaker");

    const isAccessories =
        categoryName.includes("accessor");

    // Product Sizes
    const sizes = isAccessories
        ? []
        : isShoes
            ? ["36", "37", "38", "39", "40", "41", "42", "43"]
            : ["S", "M", "L", "XL"];

    // Fetch Product
    const fetchProduct = useCallback(async () => {
        try {
            setLoading(true);
            setMessage("");

            const response = await api.get(`/products/${id}`);

            const productData =
                response.data.product ||
                response.data.data ||
                response.data;

            setProduct(productData);
            setQuantity(1);
            setSelectedSize("");

        } catch (error) {
            console.error("Fetch Product Error:", error);
            setProduct(null);
            setMessage("Product not found.");

        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchProduct();
    }, [fetchProduct]);

    // Add to Cart
    const addToCart = async () => {
        setMessage("");
        setIsError(false);

        const token = localStorage.getItem("token");

        // Check Login
        if (!token) {
            navigate("/login");
            return;
        }

        // Check Product
        if (!product || !product.id) {
            setMessage("Product information is invalid.");
            setIsError(true);
            return;
        }

        // Accessories do not require size
        if (!isAccessories && !selectedSize) {
            setMessage("Please select a size.");
            setIsError(true);
            return;
        }

        // Check Stock
        if (Number(product.stock) <= 0) {
            setMessage("This product is out of stock.");
            setIsError(true);
            return;
        }

        if (quantity > Number(product.stock)) {
            setMessage("Quantity exceeds available stock.");
            setIsError(true);
            return;
        }

        try {
            setAdding(true);

            await api.post("/cart", {
                product_id: Number(product.id),
                quantity: Number(quantity),
                size: isAccessories ? null : selectedSize,
            });

            setMessage("Product added to cart successfully!");
            setIsError(false);

            window.dispatchEvent(new Event("cartUpdated"));

        } catch (error) {
            console.error(
                "Add to Cart Error:",
                error.response?.data || error
            );

            if (error.response?.status === 401) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");

                window.dispatchEvent(new Event("authChanged"));
                navigate("/login");
                return;
            }

            const errors = error.response?.data?.errors;

            if (errors) {
                setMessage(Object.values(errors).flat()[0]);
            } else {
                setMessage(
                    error.response?.data?.message ||
                    "Unable to add product to cart."
                );
            }

            setIsError(true);

        } finally {
            setAdding(false);
        }
    };

    // Loading
    if (loading) {
        return (
            <div className="text-center py-32 text-gray-500">
                Loading product...
            </div>
        );
    }

    // Product Not Found
    if (!product || !product.id) {
        return (
            <div className="text-center py-32">
                <p>{message || "Product not found."}</p>

                <button
                    onClick={() => navigate("/products")}
                    className="mt-5 underline"
                >
                    Back to Products
                </button>
            </div>
        );
    }

    return (
        <main className="max-w-7xl mx-auto px-5 lg:px-10 py-16">

            {/* Back Button */}
            <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-sm text-gray-500 mb-10"
            >
                <ArrowLeft size={17} />
                Back
            </button>

            <div className="grid md:grid-cols-2 gap-12 lg:gap-20">

                {/* Product Image */}
                <div className="bg-gray-100 aspect-[4/5] overflow-hidden">
                    <img
                        src={
                            product.image ||
                            "https://placehold.co/800x1000?text=MyShop"
                        }
                        alt={product.name}
                        className="w-full h-full object-cover"
                    />
                </div>

                {/* Product Information */}
                <div className="flex flex-col justify-center">

                    <p className="text-xs tracking-[4px] text-gray-400 mb-5">
                        MYSHOP COLLECTION
                    </p>

                    <h1 className="text-4xl lg:text-5xl font-serif mb-6">
                        {product.name}
                    </h1>

                    <p className="text-2xl mb-7">
                        ${Number(product.price || 0).toFixed(2)}
                    </p>

                    {/* Description */}
                    <div className="border-y border-gray-200 py-6 mb-7">
                        <p className="text-sm text-gray-600 leading-8">
                            {product.description ||
                                "A timeless fashion piece designed for your everyday style."}
                        </p>
                    </div>

                    {/* Stock */}
                    <p className="text-sm mb-7">
                        Availability:

                        <span
                            className={`ml-2 ${
                                Number(product.stock) > 0
                                    ? "text-green-700"
                                    : "text-red-600"
                            }`}
                        >
                            {Number(product.stock) > 0
                                ? `${product.stock} in stock`
                                : "Out of stock"}
                        </span>
                    </p>

                    {/* Select Size */}
                    {!isAccessories && (
                        <div className="mb-7">

                            <div className="flex justify-between items-center mb-3">
                                <p className="text-sm font-medium">
                                    Select Size
                                </p>

                                <span className="text-xs text-gray-400">
                                    {isShoes
                                        ? "Shoe Size"
                                        : "Clothing Size"}
                                </span>
                            </div>

                            <div className="flex flex-wrap gap-3">

                                {sizes.map((size) => (
                                    <button
                                        key={size}
                                        type="button"
                                        onClick={() => {
                                            setSelectedSize(size);
                                            setMessage("");
                                        }}
                                        disabled={adding}
                                        className={`min-w-12 h-12 px-4 border text-sm transition ${
                                            selectedSize === size
                                                ? "bg-black text-white border-black"
                                                : "border-gray-300 hover:border-black"
                                        }`}
                                    >
                                        {size}
                                    </button>
                                ))}

                            </div>

                            {selectedSize && (
                                <p className="text-xs text-green-700 mt-3">
                                    Selected Size: {selectedSize}
                                </p>
                            )}

                        </div>
                    )}

                    {/* Accessories Notice */}
                    {isAccessories && (
                        <p className="text-sm text-gray-500 mb-7">
                            This product does not require size selection.
                        </p>
                    )}

                    {/* Quantity */}
                    <div className="mb-7">

                        <p className="text-sm mb-3">
                            Quantity
                        </p>

                        <div className="flex items-center border border-gray-300 w-fit">

                            <button
                                type="button"
                                onClick={() =>
                                    setQuantity((q) => Math.max(1, q - 1))
                                }
                                disabled={quantity <= 1 || adding}
                                className="px-5 py-3 disabled:opacity-30"
                            >
                                -
                            </button>

                            <span className="px-5">
                                {quantity}
                            </span>

                            <button
                                type="button"
                                onClick={() =>
                                    setQuantity((q) =>
                                        Math.min(
                                            Number(product.stock),
                                            q + 1
                                        )
                                    )
                                }
                                disabled={
                                    quantity >= Number(product.stock) ||
                                    adding
                                }
                                className="px-5 py-3 disabled:opacity-30"
                            >
                                +
                            </button>

                        </div>
                    </div>

                    {/* Add to Cart */}
                    <button
                        type="button"
                        onClick={addToCart}
                        disabled={
                            Number(product.stock) <= 0 || adding
                        }
                        className="w-full bg-black text-white py-4 flex justify-center items-center gap-3 tracking-widest text-sm hover:bg-gray-800 disabled:bg-gray-400"
                    >
                        <ShoppingBag size={18} />

                        {adding
                            ? "ADDING..."
                            : Number(product.stock) <= 0
                                ? "OUT OF STOCK"
                                : "ADD TO CART"}
                    </button>

                    {/* Message */}
                    {message && (
                        <p
                            className={`text-sm mt-5 text-center ${
                                isError
                                    ? "text-red-600"
                                    : "text-green-700"
                            }`}
                        >
                            {message}
                        </p>
                    )}

                </div>
            </div>
        </main>
    );
}

export default ProductDetails;
