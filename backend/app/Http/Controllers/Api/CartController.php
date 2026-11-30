<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Cart;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CartController extends Controller
{
    // GET: View user's cart
    public function index(Request $request)
    {
        $cartItems = Cart::with('product')
            ->where('user_id', $request->user()->id)
            ->get();

        $total = $cartItems->sum(function ($item) {
            return $item->quantity * ($item->product?->price ?? 0);
        });

        return response()->json([
            'success' => true,
            'items' => $cartItems,
            'data' => $cartItems,
            'total' => $total,
        ]);
    }

    // POST: Add product to cart
    public function store(Request $request)
    {
        // Validate request
        $validated = $request->validate([
            'product_id' => [
                'required',
                'exists:products,id',
            ],

            'quantity' => [
                'required',
                'integer',
                'min:1',
            ],

            'size' => [
                'nullable',
                'string',
                'max:10',
                Rule::in([
                    'S', 'M', 'L', 'XL',
                    '36', '37', '38', '39',
                    '40', '41', '42', '43',
                ]),
            ],
        ]);

        // Find product
        $product = Product::findOrFail(
            $validated['product_id']
        );

        // Check stock
        if ($product->stock < $validated['quantity']) {
            return response()->json([
                'success' => false,
                'message' => 'Not enough product stock',
            ], 422);
        }

        // Find existing cart item by user + product + size
        $cartQuery = Cart::where(
            'user_id',
            $request->user()->id
        )->where(
            'product_id',
            $product->id
        );

        if (!empty($validated['size'])) {
            $cartQuery->where('size', $validated['size']);
        } else {
            $cartQuery->whereNull('size');
        }

        $cart = $cartQuery->first();

        // Calculate new quantity
        $newQuantity = ($cart?->quantity ?? 0)
            + $validated['quantity'];

        // Check available stock
        if ($newQuantity > $product->stock) {
            return response()->json([
                'success' => false,
                'message' => 'Not enough product stock',
            ], 422);
        }

        // Update existing cart item
        if ($cart) {
            $cart->update([
                'quantity' => $newQuantity,
            ]);
        } else {
            // Create new cart item
            $cart = Cart::create([
                'user_id' => $request->user()->id,
                'product_id' => $product->id,
                'quantity' => $validated['quantity'],
                'size' => $validated['size'] ?? null,
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Product added to cart successfully',
            'data' => $cart->load('product'),
        ], 201);
    }

    // PUT: Update cart quantity
    public function update(Request $request, string $id)
    {
        $validated = $request->validate([
            'quantity' => 'required|integer|min:1',
        ]);

        $cart = Cart::where(
            'user_id',
            $request->user()->id
        )->find($id);

        if (!$cart) {
            return response()->json([
                'success' => false,
                'message' => 'Cart item not found',
            ], 404);
        }

        $product = Product::find($cart->product_id);

        if (!$product || $validated['quantity'] > $product->stock) {
            return response()->json([
                'success' => false,
                'message' => 'Not enough product stock',
            ], 422);
        }

        $cart->update([
            'quantity' => $validated['quantity'],
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Cart updated successfully',
            'data' => $cart->load('product'),
        ]);
    }

    // DELETE: Remove item from cart
    public function destroy(Request $request, string $id)
    {
        $cart = Cart::where(
            'user_id',
            $request->user()->id
        )->find($id);

        if (!$cart) {
            return response()->json([
                'success' => false,
                'message' => 'Cart item not found',
            ], 404);
        }

        $cart->delete();

        return response()->json([
            'success' => true,
            'message' => 'Product removed from cart',
        ]);
    }
}
