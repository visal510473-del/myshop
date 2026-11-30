<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;

class UserController extends Controller
{
    // Check Admin
    private function checkAdmin(Request $request)
    {
        return $request->user()->role === 'admin';
    }

    // GET: All Users
    public function index(Request $request)
    {
        if (!$this->checkAdmin($request)) {
            return response()->json([
                'message' => 'Admin access required'
            ], 403);
        }

        $users = User::select(
            'id',
            'name',
            'email',
            'role',
            'created_at'
        )->latest()->get();

        return response()->json([
            'success' => true,
            'users' => $users
        ]);
    }

    // GET: User Detail
    public function show(Request $request, $id)
    {
        if (!$this->checkAdmin($request)) {
            return response()->json([
                'message' => 'Admin access required'
            ], 403);
        }

        $user = User::select(
            'id',
            'name',
            'email',
            'role',
            'created_at'
        )->findOrFail($id);

        return response()->json([
            'success' => true,
            'user' => $user
        ]);
    }

    // PATCH: Update User Role
    public function updateRole(Request $request, $id)
    {
        if (!$this->checkAdmin($request)) {
            return response()->json([
                'message' => 'Admin access required'
            ], 403);
        }

        $request->validate([
            'role' => 'required|in:admin,customer'
        ]);

        $user = User::findOrFail($id);

        // Prevent changing own role
        if ($user->id === $request->user()->id) {
            return response()->json([
                'message' => 'You cannot change your own role'
            ], 403);
        }

        $user->update([
            'role' => $request->role
        ]);

        return response()->json([
            'success' => true,
            'message' => 'User role updated successfully',
            'user' => $user->only([
                'id', 'name', 'email', 'role'
            ])
        ]);
    }

    // DELETE: User
    public function destroy(Request $request, $id)
    {
        if (!$this->checkAdmin($request)) {
            return response()->json([
                'message' => 'Admin access required'
            ], 403);
        }

        $user = User::findOrFail($id);

        // Prevent deleting own account
        if ($user->id === $request->user()->id) {
            return response()->json([
                'message' => 'You cannot delete your own account'
            ], 403);
        }

        $user->delete();

        return response()->json([
            'success' => true,
            'message' => 'User deleted successfully'
        ]);
    }
}
