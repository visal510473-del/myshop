
import { useCallback, useEffect, useState } from "react";
import {
    RefreshCw,
    Search,
    Eye,
    X,
    Package,
    User,
    Phone,
    MapPin,
    ShoppingBag,
} from "lucide-react";
import api from "../services/api";

const statuses = [
    "pending",
    "processing",
    "completed",
    "cancelled",
];

function AdminOrders({ embedded = false }) {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [updatingId, setUpdatingId] = useState(null);
    const [error, setError] = useState("");
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [detailLoading, setDetailLoading] = useState(false);

    // Load Orders
    const loadOrders = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/admin/orders");
            const body = response.data;

            const list =
                Array.isArray(body) ? body :
                body.orders || body.data?.orders ||
                body.data || body.results || [];

            setOrders(Array.isArray(list) ? list : []);

        } catch (err) {
            console.error("LOAD ORDERS ERROR:", err.response?.data || err.message);

            setError(
                err.response?.data?.message ||
                "មិនអាចទាញយក Orders បានទេ។"
            );

        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadOrders();
    }, [loadOrders]);

    // View Order Details
    const viewOrderDetails = async (order) => {
        try {
            setDetailLoading(true);
            setSelectedOrder(order);

            const response = await api.get(
                `/admin/orders/${order.id}`
            );

            const body = response.data;

            const detail =
                body.data?.order ||
                body.data ||
                body.order ||
                body;

            setSelectedOrder(detail);

        } catch (err) {
            console.error(
                "ORDER DETAIL ERROR:",
                err.response?.data || err.message
            );

            // Use Order List data if detail API fails
            setSelectedOrder(order);

        } finally {
            setDetailLoading(false);
        }
    };

    // Update Order Status
    const updateStatus = async (orderId, status) => {
        try {
            setUpdatingId(orderId);

            await api.patch(
                `/admin/orders/${orderId}/status`,
                { status }
            );

            await loadOrders();

            if (selectedOrder?.id === orderId) {
                setSelectedOrder((previous) => ({
                    ...previous,
                    status,
                }));
            }

        } catch (err) {
            alert(
                err.response?.data?.message ||
                "មិនអាចប្ដូរ Order Status បានទេ។"
            );

        } finally {
            setUpdatingId(null);
        }
    };

    // Search Orders
    const filteredOrders = orders.filter((order) => {
        const keyword = search.toLowerCase();

        const id = String(order.id || "");

        const customer = String(
            order.user?.name ||
            order.customer_name ||
            ""
        );

        const email = String(
            order.user?.email ||
            order.email ||
            ""
        );

        return (
            id.includes(keyword) ||
            customer.toLowerCase().includes(keyword) ||
            email.toLowerCase().includes(keyword)
        );
    });

    // Format Money
    const formatMoney = (value) =>
        `$${Number(value || 0).toFixed(2)}`;

    // Status Style
    const statusStyle = (status) => {
        const styles = {
            pending: "bg-yellow-100 text-yellow-700",
            processing: "bg-blue-100 text-blue-700",
            completed: "bg-green-100 text-green-700",
            cancelled: "bg-red-100 text-red-700",
        };

        return styles[status] || "bg-gray-100 text-gray-700";
    };

    // Get Order Items
    const orderItems =
        selectedOrder?.order_items ||
        selectedOrder?.orderItems ||
        [];

    return (
        <main
            className={`bg-gray-100 ${
                embedded
                    ? "w-full"
                    : "min-h-screen p-5 md:p-8"
            }`}
        >
            {/* HEADER */}
            <div className="flex flex-wrap justify-between items-center gap-4 mb-8">

                <div>
                    <h2 className="text-2xl font-semibold">
                        Orders
                    </h2>

                    <p className="text-gray-500 mt-1">
                        Manage customer orders
                    </p>
                </div>

                <button
                    onClick={loadOrders}
                    className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800"
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>

            </div>

            {/* SEARCH */}
            <div className="bg-white rounded-xl p-4 mb-6 shadow-sm">

                <div className="relative max-w-md">

                    <Search
                        className="absolute left-3 top-3 text-gray-400"
                        size={18}
                    />

                    <input
                        value={search}
                        onChange={(e) =>
                            setSearch(e.target.value)
                        }
                        placeholder="Search order ID, customer or email..."
                        className="w-full border rounded-lg py-2.5 pl-10 pr-4 outline-none focus:ring-2 focus:ring-black"
                    />

                </div>

            </div>

            {/* ERROR */}
            {error && (
                <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-5">
                    {error}
                </div>
            )}

            {/* ORDERS TABLE */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">

                {loading ? (

                    <p className="p-8 text-center text-gray-500">
                        Loading orders...
                    </p>

                ) : filteredOrders.length === 0 ? (

                    <p className="p-8 text-center text-gray-500">
                        No orders found.
                    </p>

                ) : (

                    <div className="overflow-x-auto">

                        <table className="w-full text-sm text-left">

                            <thead className="bg-gray-50 text-gray-600">
                                <tr>
                                    <th className="p-4">Order ID</th>
                                    <th className="p-4">Customer</th>
                                    <th className="p-4">Total</th>
                                    <th className="p-4">Date</th>
                                    <th className="p-4">Status</th>
                                    <th className="p-4">Update Status</th>
                                    <th className="p-4">Details</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filteredOrders.map((order) => (

                                    <tr
                                        key={order.id}
                                        className="border-t hover:bg-gray-50"
                                    >

                                        <td className="p-4 font-semibold">
                                            #{order.id}
                                        </td>

                                        <td className="p-4">
                                            <p className="font-medium">
                                                {order.user?.name ||
                                                    order.customer_name ||
                                                    "Customer"}
                                            </p>

                                            <p className="text-gray-500 text-xs">
                                                {order.user?.email ||
                                                    order.email ||
                                                    ""}
                                            </p>
                                        </td>

                                        <td className="p-4 font-semibold">
                                            {formatMoney(order.total)}
                                        </td>

                                        <td className="p-4 text-gray-500">
                                            {order.created_at
                                                ? new Date(
                                                    order.created_at
                                                ).toLocaleDateString()
                                                : "-"}
                                        </td>

                                        <td className="p-4">
                                            <span
                                                className={`px-3 py-1 rounded-full text-xs font-semibold ${statusStyle(
                                                    order.status
                                                )}`}
                                            >
                                                {order.status || "unknown"}
                                            </span>
                                        </td>

                                        <td className="p-4">
                                            <select
                                                value={
                                                    order.status || "pending"
                                                }
                                                disabled={
                                                    updatingId === order.id
                                                }
                                                onChange={(e) =>
                                                    updateStatus(
                                                        order.id,
                                                        e.target.value
                                                    )
                                                }
                                                className="border rounded-lg p-2 bg-white disabled:opacity-50"
                                            >
                                                {statuses.map((status) => (
                                                    <option
                                                        key={status}
                                                        value={status}
                                                    >
                                                        {status}
                                                    </option>
                                                ))}
                                            </select>
                                        </td>

                                        <td className="p-4">
                                            <button
                                                onClick={() =>
                                                    viewOrderDetails(order)
                                                }
                                                className="flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-white hover:bg-blue-700"
                                            >
                                                <Eye size={16} />
                                                View
                                            </button>
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

            {/* ORDER DETAILS MODAL */}
            {selectedOrder && (

                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

                    <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-xl">

                        {/* MODAL HEADER */}
                        <div className="sticky top-0 flex items-center justify-between border-b bg-white p-5">

                            <div>
                                <h3 className="text-xl font-bold">
                                    Order #{selectedOrder.id}
                                </h3>

                                <p className="text-sm text-gray-500">
                                    Customer Order Details
                                </p>
                            </div>

                            <button
                                onClick={() =>
                                    setSelectedOrder(null)
                                }
                                className="rounded-lg p-2 hover:bg-gray-100"
                            >
                                <X size={22} />
                            </button>

                        </div>

                        <div className="space-y-6 p-5">

                            {/* CUSTOMER INFORMATION */}
                            <section>

                                <h4 className="mb-3 flex items-center gap-2 font-bold">
                                    <User size={18} />
                                    Customer Information
                                </h4>

                                <div className="space-y-2 rounded-xl bg-gray-50 p-4 text-sm">

                                    <p>
                                        <strong>Name:</strong>{" "}
                                        {selectedOrder.customer_name ||
                                            selectedOrder.user?.name ||
                                            "N/A"}
                                    </p>

                                    <p>
                                        <strong>Email:</strong>{" "}
                                        {selectedOrder.user?.email ||
                                            selectedOrder.email ||
                                            "N/A"}
                                    </p>

                                    <p className="flex items-center gap-2">
                                        <Phone size={15} />
                                        {selectedOrder.phone || "N/A"}
                                    </p>

                                    <p className="flex items-center gap-2">
                                        <MapPin size={15} />
                                        {selectedOrder.address || "N/A"}
                                    </p>

                                    {selectedOrder.notes && (
                                        <p>
                                            <strong>Notes:</strong>{" "}
                                            {selectedOrder.notes}
                                        </p>
                                    )}

                                </div>

                            </section>

                            {/* PURCHASED PRODUCTS */}
                            <section>

                                <h4 className="mb-3 flex items-center gap-2 font-bold">
                                    <ShoppingBag size={18} />
                                    Purchased Products
                                </h4>

                                {detailLoading ? (

                                    <p className="py-6 text-center text-gray-500">
                                        Loading order details...
                                    </p>

                                ) : orderItems.length === 0 ? (

                                    <p className="rounded-xl bg-yellow-50 p-4 text-center text-sm text-yellow-700">
                                        មិនទាន់មាន Product Details ក្នុង API Response ទេ។
                                    </p>

                                ) : (

                                    <div className="overflow-x-auto rounded-xl border">

                                        <table className="w-full text-sm">

                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="p-3 text-left">
                                                        Product
                                                    </th>

                                                    <th className="p-3 text-center">
                                                        Size
                                                    </th>

                                                    <th className="p-3 text-center">
                                                        Price
                                                    </th>

                                                    <th className="p-3 text-center">
                                                        Qty
                                                    </th>

                                                    <th className="p-3 text-right">
                                                        Subtotal
                                                    </th>
                                                </tr>
                                            </thead>

                                            <tbody>

                                                {orderItems.map((item, index) => (

                                                    <tr
                                                        key={item.id || index}
                                                        className="border-t"
                                                    >

                                                        {/* PRODUCT */}
                                                        <td className="p-3">
                                                            <div className="flex items-center gap-2">

                                                                <Package
                                                                    size={18}
                                                                    className="text-gray-400 shrink-0"
                                                                />

                                                                <span className="font-medium">
                                                                    {item.product_name ||
                                                                        item.product?.name ||
                                                                        "Product"}
                                                                </span>

                                                            </div>
                                                        </td>

                                                        {/* SIZE */}
                                                        <td className="p-3 text-center">

                                                            {item.size ? (

                                                                <span className="inline-block rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                                                                    {item.size}
                                                                </span>

                                                            ) : (

                                                                <span className="text-gray-400">
                                                                    N/A
                                                                </span>

                                                            )}

                                                        </td>

                                                        {/* PRICE */}
                                                        <td className="p-3 text-center">
                                                            {formatMoney(item.price)}
                                                        </td>

                                                        {/* QUANTITY */}
                                                        <td className="p-3 text-center">
                                                            {item.quantity}
                                                        </td>

                                                        {/* SUBTOTAL */}
                                                        <td className="p-3 text-right font-semibold">
                                                            {formatMoney(
                                                                Number(item.price) *
                                                                Number(item.quantity)
                                                            )}
                                                        </td>

                                                    </tr>

                                                ))}

                                            </tbody>

                                        </table>

                                    </div>

                                )}

                            </section>

                            {/* ORDER TOTAL AND STATUS */}
                            <section className="rounded-xl bg-gray-50 p-4">

                                <div className="mb-3 flex justify-between">

                                    <span className="text-gray-500">
                                        Order Total
                                    </span>

                                    <span className="text-xl font-bold text-green-700">
                                        {formatMoney(selectedOrder.total)}
                                    </span>

                                </div>

                                <div className="flex items-center justify-between">

                                    <span className="text-gray-500">
                                        Status
                                    </span>

                                    <span
                                        className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle(
                                            selectedOrder.status
                                        )}`}
                                    >
                                        {selectedOrder.status || "unknown"}
                                    </span>

                                </div>

                            </section>

                        </div>

                        {/* MODAL FOOTER */}
                        <div className="border-t p-4 text-right">

                            <button
                                onClick={() =>
                                    setSelectedOrder(null)
                                }
                                className="rounded-lg bg-black px-5 py-2 text-white hover:bg-gray-800"
                            >
                                Close
                            </button>

                        </div>

                    </div>

                </div>

            )}

        </main>
    );
}

export default AdminOrders;
