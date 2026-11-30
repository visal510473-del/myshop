
import { useCallback, useEffect, useState } from "react";
import {
    RefreshCw,
    Search,
    Trash2,
} from "lucide-react";
import api from "../services/api";

function AdminUsers({ embedded = false }) {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [error, setError] = useState("");
    const [busyId, setBusyId] = useState(null);

    const loadCustomers = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/admin/users");
            const body = response.data;

            const list =
                Array.isArray(body) ? body :
                body.users || body.data?.users ||
                body.data || body.results || [];

            setCustomers(Array.isArray(list) ? list : []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "មិនអាចទាញយក Customers បានទេ។"
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadCustomers();
    }, [loadCustomers]);

    const updateRole = async (userId, role) => {
        try {
            setBusyId(userId);

            await api.patch(`/admin/users/${userId}/role`, {
                role,
            });

            setCustomers((previous) =>
                previous.map((user) =>
                    user.id === userId
                        ? { ...user, role }
                        : user
                )
            );
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "មិនអាចប្ដូរ Role បានទេ។"
            );
        } finally {
            setBusyId(null);
        }
    };

    const deleteCustomer = async (userId) => {
        const confirmed = window.confirm(
            "តើអ្នកប្រាកដថាចង់លុបគណនីនេះមែនទេ?"
        );

        if (!confirmed) return;

        try {
            setBusyId(userId);

            await api.delete(`/admin/users/${userId}`);

            setCustomers((previous) =>
                previous.filter((user) => user.id !== userId)
            );
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "មិនអាចលុប User បានទេ។"
            );
        } finally {
            setBusyId(null);
        }
    };

    const filteredCustomers = customers.filter((user) => {
        const keyword = search.toLowerCase();

        return (
            String(user.name || "").toLowerCase().includes(keyword) ||
            String(user.email || "").toLowerCase().includes(keyword) ||
            String(user.id || "").includes(keyword)
        );
    });

    return (
        <main className={`bg-gray-100 ${embedded ? "w-full" : "min-h-screen p-5 md:p-8"}`}>
            <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
                <div>
                    <h2 className="text-2xl font-semibold">Customers</h2>
                    <p className="text-gray-500 mt-1">
                        Manage registered users
                    </p>
                </div>

                <button
                    onClick={loadCustomers}
                    className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800"
                >
                    <RefreshCw size={17} /> Refresh
                </button>
            </div>

            <div className="bg-white rounded-xl p-4 mb-6 shadow-sm">
                <div className="relative max-w-md">
                    <Search
                        className="absolute left-3 top-3 text-gray-400"
                        size={18}
                    />

                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search name, email or ID..."
                        className="w-full border rounded-lg py-2.5 pl-10 pr-4 outline-none focus:ring-2 focus:ring-black"
                    />
                </div>
            </div>

            {error && (
                <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-5">
                    {error}
                </div>
            )}

            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                {loading ? (
                    <p className="p-8 text-center text-gray-500">
                        Loading customers...
                    </p>
                ) : filteredCustomers.length === 0 ? (
                    <p className="p-8 text-center text-gray-500">
                        No customers found.
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-gray-50 text-gray-600">
                                <tr>
                                    <th className="p-4">ID</th>
                                    <th className="p-4">Customer</th>
                                    <th className="p-4">Email</th>
                                    <th className="p-4">Role</th>
                                    <th className="p-4">Joined</th>
                                    <th className="p-4">Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredCustomers.map((user) => (
                                    <tr
                                        key={user.id}
                                        className="border-t hover:bg-gray-50"
                                    >
                                        <td className="p-4">
                                            #{user.id}
                                        </td>

                                        <td className="p-4 font-medium">
                                            {user.name}
                                        </td>

                                        <td className="p-4 text-gray-500">
                                            {user.email}
                                        </td>

                                        <td className="p-4">
                                            <select
                                                value={user.role || "customer"}
                                                disabled={busyId === user.id}
                                                onChange={(e) =>
                                                    updateRole(
                                                        user.id,
                                                        e.target.value
                                                    )
                                                }
                                                className="border rounded-lg p-2 bg-white disabled:opacity-50"
                                            >
                                                <option value="customer">
                                                    Customer
                                                </option>
                                                <option value="admin">
                                                    Admin
                                                </option>
                                            </select>
                                        </td>

                                        <td className="p-4 text-gray-500">
                                            {user.created_at
                                                ? new Date(
                                                    user.created_at
                                                ).toLocaleDateString()
                                                : "-"}
                                        </td>

                                        <td className="p-4">
                                            <button
                                                onClick={() =>
                                                    deleteCustomer(user.id)
                                                }
                                                disabled={busyId === user.id}
                                                className="flex items-center gap-2 text-red-600 hover:bg-red-50 px-3 py-2 rounded-lg disabled:opacity-50"
                                            >
                                                <Trash2 size={16} />
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </main>
    );
}

export default AdminUsers;
