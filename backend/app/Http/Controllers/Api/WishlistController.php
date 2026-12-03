<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Listing;
use App\Models\Wishlist;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WishlistController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $listings = $user->wishlistListings()
            ->with(['user', 'category', 'subcategory', 'images'])
            ->where('listings.status', 'active')
            ->orderByDesc('wishlists.created_at')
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

    public function toggle(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'listing_id' => ['required', 'integer', 'exists:listings,id'],
        ]);

        $user = $request->user();
        $listingId = (int) $validated['listing_id'];

        $existing = Wishlist::where('user_id', $user->id)
            ->where('listing_id', $listingId)
            ->first();

        if ($existing) {
            $existing->delete();
            $wishlisted = false;
        } else {
            Wishlist::create([
                'user_id' => $user->id,
                'listing_id' => $listingId,
            ]);
            $wishlisted = true;
        }

        $ids = Wishlist::where('user_id', $user->id)
            ->pluck('listing_id')
            ->values()
            ->all();

        return response()->json([
            'success' => true,
            'data' => [
                'wishlisted' => $wishlisted,
                'ids' => $ids,
            ],
            'message' => $wishlisted ? 'Saved to wishlist.' : 'Removed from wishlist.',
        ]);
    }
}
