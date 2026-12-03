<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Listing;
use App\Models\ListingImage;
use App\Models\Subcategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ListingController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $authUserId = $request->user('sanctum')?->id;

        $query = Listing::query()
            ->with(['user', 'category', 'subcategory', 'images'])
            ->where('status', 'active');

        if ($search = trim((string) $request->query('query', ''))) {
            $query->where(function ($q) use ($search) {
                $like = '%' . $search . '%';
                $q->where('name', 'like', $like)
                    ->orWhere('detail', 'like', $like)
                    ->orWhere('subcategory_name', 'like', $like)
                    ->orWhere('country', 'like', $like)
                    ->orWhere('state', 'like', $like)
                    ->orWhere('city', 'like', $like)
                    ->orWhere('area', 'like', $like)
                    ->orWhereHas('category', fn ($cat) => $cat->where('name', 'like', $like));
            });
        }

        $type = $request->query('type');
        if ($type && $type !== 'all' && in_array($type, ['product', 'service'], true)) {
            $query->where('type', $type);
        }

        $categorySlug = $request->query('categorySlug');
        if ($categorySlug && $categorySlug !== 'all') {
            $query->whereHas('category', fn ($q) => $q->where('slug', $categorySlug));
        }

        $subcategory = $request->query('subcategory');
        if ($subcategory && $subcategory !== 'all') {
            $query->where('subcategory_name', $subcategory);
        }

        if ($country = $request->query('country')) {
            if ($country !== 'all') {
                $query->whereRaw('LOWER(country) = ?', [strtolower($country)]);
            }
        }

        if ($state = $request->query('state')) {
            if ($state !== 'all') {
                $query->whereRaw('LOWER(state) = ?', [strtolower($state)]);
            }
        }

        if ($city = $request->query('city')) {
            if ($city !== 'all') {
                $citySlug = Str::slug($city);
                $query->where(function ($q) use ($city, $citySlug) {
                    $q->where('city_slug', $citySlug)
                        ->orWhereRaw('LOWER(city) = ?', [strtolower($city)]);
                });
            }
        }

        if ($area = $request->query('area')) {
            if ($area !== 'all') {
                $query->whereRaw('LOWER(area) = ?', [strtolower($area)]);
            }
        }

        if ($request->filled('minPrice') && is_numeric($request->query('minPrice'))) {
            $query->where('price', '>=', (int) $request->query('minPrice'));
        }

        if ($request->filled('maxPrice') && is_numeric($request->query('maxPrice'))) {
            $query->where('price', '<=', (int) $request->query('maxPrice'));
        }

        $sortBy = $request->query('sortBy', 'newest');
        if ($sortBy === 'price_asc') {
            $query->orderBy('price', 'asc');
        } elseif ($sortBy === 'price_desc') {
            $query->orderBy('price', 'desc');
        } else {
            $query->orderByDesc('created_at')->orderByDesc('id');
        }

        $listings = $query->get()
            ->map(fn (Listing $listing) => $listing->toApiArray($authUserId))
            ->values();

        return response()->json([
            'success' => true,
            'data' => $listings,
            'meta' => [
                'total' => $listings->count(),
                'source' => 'laravel_api',
            ],
        ]);
    }

    public function show(Request $request, Listing $listing): JsonResponse
    {
        $authUserId = $request->user('sanctum')?->id;

        if ($listing->status !== 'active' && $listing->user_id !== $authUserId) {
            return response()->json([
                'success' => false,
                'data' => null,
                'message' => 'Listing not found.',
            ], 404);
        }

        $listing->load(['user', 'category', 'subcategory', 'images']);

        return response()->json([
            'success' => true,
            'data' => $listing->toApiArray($authUserId),
            'meta' => [
                'total' => 1,
                'source' => 'laravel_api',
            ],
        ]);
    }

    public function myListings(Request $request): JsonResponse
    {
        $user = $request->user();

        $listings = $user->listings()
            ->with(['user', 'category', 'subcategory', 'images'])
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->get()
            ->map(fn (Listing $listing) => $listing->toApiArray($user->id))
            ->values();

        return response()->json([
            'success' => true,
            'data' => $listings,
            'meta' => [
                'total' => $listings->count(),
                'source' => 'laravel_api',
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validateListingPayload($request);
        $user = $request->user();

        $category = Category::where('slug', $validated['categorySlug'])->firstOrFail();
        $subcategory = Subcategory::where('category_id', $category->id)
            ->where('name', $validated['subcategory'])
            ->first();

        $listing = DB::transaction(function () use ($request, $validated, $user, $category, $subcategory) {
            $listing = Listing::create([
                'user_id' => $user->id,
                'category_id' => $category->id,
                'subcategory_id' => $subcategory?->id,
                'subcategory_name' => $validated['subcategory'],
                'type' => $validated['type'],
                'status' => $validated['status'] ?? 'active',
                'name' => trim($validated['name']),
                'slug' => Str::slug($validated['name']) . '-' . Str::random(5),
                'detail' => trim($validated['detail']),
                'country' => trim($validated['country']),
                'state' => trim($validated['state']),
                'city' => trim($validated['city']),
                'city_slug' => Str::slug($validated['city']),
                'area' => trim($validated['area']),
                'price' => (int) $validated['price'],
            ]);

            $this->syncPrimaryImage($request, $listing, $validated['imageUrl'] ?? null);

            return $listing;
        });

        $listing->load(['user', 'category', 'subcategory', 'images']);

        return response()->json([
            'success' => true,
            'data' => $listing->toApiArray($user->id),
            'message' => 'Listing published successfully.',
            'meta' => [
                'total' => 1,
                'source' => 'laravel_api',
            ],
        ], 201);
    }

    public function update(Request $request, Listing $listing): JsonResponse
    {
        $user = $request->user();

        if ($listing->user_id !== $user->id) {
            return response()->json([
                'success' => false,
                'message' => 'Forbidden: You can only edit your own listings.',
            ], 403);
        }

        $validated = $this->validateListingPayload($request);
        $category = Category::where('slug', $validated['categorySlug'])->firstOrFail();
        $subcategory = Subcategory::where('category_id', $category->id)
            ->where('name', $validated['subcategory'])
            ->first();

        DB::transaction(function () use ($request, $validated, $listing, $category, $subcategory) {
            $listing->update([
                'category_id' => $category->id,
                'subcategory_id' => $subcategory?->id,
                'subcategory_name' => $validated['subcategory'],
                'type' => $validated['type'],
                'status' => $validated['status'] ?? $listing->status,
                'name' => trim($validated['name']),
                'slug' => Str::slug($validated['name']),
                'detail' => trim($validated['detail']),
                'country' => trim($validated['country']),
                'state' => trim($validated['state']),
                'city' => trim($validated['city']),
                'city_slug' => Str::slug($validated['city']),
                'area' => trim($validated['area']),
                'price' => (int) $validated['price'],
            ]);

            if ($request->hasFile('image') || array_key_exists('imageUrl', $validated)) {
                $this->syncPrimaryImage($request, $listing, $validated['imageUrl'] ?? null);
            }
        });

        $listing->load(['user', 'category', 'subcategory', 'images']);

        return response()->json([
            'success' => true,
            'data' => $listing->toApiArray($user->id),
            'message' => 'Listing updated successfully.',
            'meta' => [
                'total' => 1,
                'source' => 'laravel_api',
            ],
        ]);
    }

    public function updateStatus(Request $request, Listing $listing): JsonResponse
    {
        $user = $request->user();

        if ($listing->user_id !== $user->id) {
            return response()->json([
                'success' => false,
                'message' => 'Forbidden: You can only update your own listings.',
            ], 403);
        }

        $validated = $request->validate([
            'status' => ['required', Rule::in(['active', 'paused', 'sold'])],
        ]);

        $listing->update(['status' => $validated['status']]);
        $listing->load(['user', 'category', 'subcategory', 'images']);

        return response()->json([
            'success' => true,
            'data' => $listing->toApiArray($user->id),
            'message' => 'Listing status updated.',
        ]);
    }

    public function destroy(Request $request, Listing $listing): JsonResponse
    {
        $user = $request->user();

        if ($listing->user_id !== $user->id) {
            return response()->json([
                'success' => false,
                'message' => 'Forbidden: You can only delete your own listings.',
            ], 403);
        }

        $listing->delete();

        return response()->json([
            'success' => true,
            'data' => null,
            'message' => 'Listing removed successfully.',
        ]);
    }

    private function validateListingPayload(Request $request): array
    {
        return $request->validate([
            'type' => ['required', Rule::in(['product', 'service'])],
            'name' => ['required', 'string', 'min:4', 'max:160'],
            'detail' => ['required', 'string', 'min:12', 'max:3000'],
            'categorySlug' => ['required', 'string', 'exists:categories,slug'],
            'subcategory' => ['required', 'string', 'max:120'],
            'country' => ['required', 'string', 'max:100'],
            'state' => ['required', 'string', 'max:120'],
            'city' => ['required', 'string', 'max:120'],
            'area' => ['required', 'string', 'max:140'],
            'price' => ['required', 'numeric', 'min:1'],
            'status' => ['nullable', Rule::in(['active', 'paused', 'sold'])],
            'imageUrl' => ['nullable', 'string'],
            'image' => ['nullable', 'image', 'max:5120'],
        ]);
    }

    private function syncPrimaryImage(Request $request, Listing $listing, ?string $imageUrl): void
    {
        $listing->images()->delete();

        if ($request->hasFile('image')) {
            $storedPath = $request->file('image')->store('listings', 'public');
            ListingImage::create([
                'listing_id' => $listing->id,
                'image_path' => asset('storage/' . $storedPath),
                'is_primary' => true,
            ]);
            return;
        }

        if ($imageUrl && trim($imageUrl) !== '') {
            ListingImage::create([
                'listing_id' => $listing->id,
                'image_path' => trim($imageUrl),
                'is_primary' => true,
            ]);
        }
    }
}
