
<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\CartController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\UserController;

// ===================================
// PUBLIC ROUTES - No Login Required
// ===================================

// Authentication
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Products
Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/{id}', [ProductController::class, 'show']);

// Categories
Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/categories/{id}', [CategoryController::class, 'show']);


// ===================================
// PROTECTED ROUTES - Login Required
// ===================================

Route::middleware('auth:sanctum')->group(function () {

    // ===================================
    // Authentication
    // ===================================

    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/profile', [AuthController::class, 'profile']);


    // ===================================
    // Product CRUD
    // ===================================

    Route::post('/products', [ProductController::class, 'store']);
    Route::put('/products/{id}', [ProductController::class, 'update']);
    Route::delete('/products/{id}', [ProductController::class, 'destroy']);


    // ===================================
    // Category CRUD
    // ===================================

    Route::post('/categories', [CategoryController::class, 'store']);
    Route::put('/categories/{id}', [CategoryController::class, 'update']);
    Route::delete('/categories/{id}', [CategoryController::class, 'destroy']);


    // ===================================
    // Cart API
    // ===================================

    Route::get('/cart', [CartController::class, 'index']);
    Route::post('/cart', [CartController::class, 'store']);
    Route::put('/cart/{id}', [CartController::class, 'update']);
    Route::delete('/cart/{id}', [CartController::class, 'destroy']);


    // ===================================
    // Customer Order API
    // ===================================

    Route::post('/checkout', [OrderController::class, 'checkout']);
    Route::get('/orders', [OrderController::class, 'index']);
    Route::get('/orders/{id}', [OrderController::class, 'show']);


    // ===================================
    // Admin Order API
    // ===================================

    // View all orders
    Route::get('/admin/orders', [OrderController::class, 'adminIndex']);

    // New Order Notification
    Route::get('/admin/orders/new', [
        OrderController::class,
        'adminNewOrders'
    ]);

    // Update order status
    Route::patch('/admin/orders/{id}/status', [
        OrderController::class,
        'updateStatus'
    ]);


    // ===================================
    // Admin Dashboard
    // ===================================

    Route::get('/admin/dashboard', [
        DashboardController::class,
        'index'
    ]);


    // ===================================
    // Admin Users Management
    // ===================================

    Route::get('/admin/users', [UserController::class, 'index']);

    Route::get('/admin/users/{id}', [
        UserController::class,
        'show'
    ]);

    Route::patch('/admin/users/{id}/role', [
        UserController::class,
        'updateRole'
    ]);

    Route::delete('/admin/users/{id}', [
        UserController::class,
        'destroy'
    ]);

});
