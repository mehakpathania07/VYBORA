<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\JsonResponse;

class CategoryController extends Controller
{
    public function index(): JsonResponse
    {
        $categories = Category::with('subcategories')
            ->orderBy('id')
            ->get()
            ->map(fn (Category $category) => $category->toApiArray())
            ->values();

        return response()->json([
            'success' => true,
            'data' => $categories,
            'meta' => [
                'total' => $categories->count(),
                'source' => 'laravel_api',
            ],
        ]);
    }
}
