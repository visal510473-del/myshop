<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Category;
use App\Models\User;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        // Check Admin Role
        if ($request->user()->role !== 'admin') {
            return response()->json([
                'success' => false,
                'message' => 'Admin access required'
            ], 403);
        }

        // =====================================
        // 1. DASHBOARD STATISTICS
        // =====================================

        $totalProducts = Product::count();

        $totalCategories = Category::count();

        $totalUsers = User::where('role', 'customer')->count();

        $totalOrders = Order::count();

        $pendingOrders = Order::where('status', 'pending')->count();

        $processingOrders = Order::where('status', 'processing')->count();

        $completedOrders = Order::where('status', 'completed')->count();

        $cancelledOrders = Order::where('status', 'cancelled')->count();

        // Revenue from completed orders
        $totalRevenue = Order::where('status', 'completed')
            ->sum('total');

        // =====================================
        // 2. REGISTERED USERS
        // =====================================

        $registeredUsers = User::where('role', 'customer')
            ->latest()
            ->take(10)
            ->get([
                'id',
                'name',
                'email',
                'created_at'
            ]);

        // =====================================
        // 3. TOTAL BUYERS
        // Customers who have placed orders
        // =====================================

        $totalBuyers = User::where('role', 'customer')
            ->whereHas('orders')
            ->count();

        // Buyers with order information
        $buyers = User::where('role', 'customer')
            ->whereHas('orders')
            ->withCount('orders')
            ->latest()
            ->take(10)
            ->get([
                'id',
                'name',
                'email',
                'created_at'
            ]);

        // =====================================
        // 4. BEST SELLING PRODUCTS
        // Count completed order quantities
        // =====================================

        $bestSellingProducts = DB::table('order_items')
            ->join('products', 'order_items.product_id', '=', 'products.id')
            ->join('orders', 'order_items.order_id', '=', 'orders.id')
            ->where('orders.status', 'completed')
            ->select(
                'products.id',
                'products.name',
                'products.price',
                'products.stock',
                DB::raw('SUM(order_items.quantity) as total_sold')
            )
            ->groupBy(
                'products.id',
                'products.name',
                'products.price',
                'products.stock'
            )
            ->orderByDesc('total_sold')
            ->take(10)
            ->get();

        // =====================================
        // 5. LOW STOCK PRODUCTS
        // Products with stock <= 5
        // =====================================

        $lowStockProducts = Product::where('stock', '<=', 5)
            ->orderBy('stock', 'asc')
            ->take(20)
            ->get([
                'id',
                'name',
                'price',
                'stock'
            ]);

        $totalLowStock = Product::where('stock', '<=', 5)->count();

        // =====================================
        // 6. RECENT ORDERS
        // =====================================

        $recentOrders = Order::with(['user', 'orderItems'])
            ->latest()
            ->take(5)
            ->get();

        // =====================================
        // 7. RESPONSE
        // =====================================

        return response()->json([
            'success' => true,
            'message' => 'Dashboard data retrieved successfully',

            'statistics' => [
                'total_products' => $totalProducts,
                'total_categories' => $totalCategories,
                'total_users' => $totalUsers,
                'total_buyers' => $totalBuyers,
                'total_orders' => $totalOrders,
                'total_revenue' => $totalRevenue,
                'total_low_stock' => $totalLowStock,
            ],

            'orders_status' => [
                'pending' => $pendingOrders,
                'processing' => $processingOrders,
                'completed' => $completedOrders,
                'cancelled' => $cancelledOrders,
            ],

            'registered_users' => $registeredUsers,

            'buyers' => $buyers,

            'best_selling_products' => $bestSellingProducts,

            'low_stock_products' => $lowStockProducts,

            'recent_orders' => $recentOrders,
        ]);
    }
}
