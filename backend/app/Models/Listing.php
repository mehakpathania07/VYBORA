<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Listing extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'category_id',
        'subcategory_id',
        'subcategory_name',
        'type',
        'status',
        'name',
        'slug',
        'detail',
        'country',
        'state',
        'city',
        'city_slug',
        'area',
        'price',
        'price_unit',
        'featured',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'integer',
            'featured' => 'boolean',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function subcategory(): BelongsTo
    {
        return $this->belongsTo(Subcategory::class);
    }

    public function images(): HasMany
    {
        return $this->hasMany(ListingImage::class)->orderByDesc('is_primary')->orderBy('id');
    }

    public function wishlists(): HasMany
    {
        return $this->hasMany(Wishlist::class);
    }

    public function toApiArray(?int $authenticatedUserId = null): array
    {
        $primaryImage = $this->images->first()?->image_path;

        return [
            'id' => $this->id,
            'userId' => $this->user_id,
            'slug' => $this->slug,
            'type' => $this->type,
            'status' => $this->status,
            'name' => $this->name,
            'detail' => $this->detail,
            'category' => $this->category?->name ?? 'Others',
            'categorySlug' => $this->category?->slug ?? 'others',
            'subcategory' => $this->subcategory?->name ?? $this->subcategory_name,
            'country' => $this->country,
            'state' => $this->state,
            'city' => $this->city,
            'citySlug' => $this->city_slug,
            'area' => $this->area,
            'price' => (int) $this->price,
            'priceUnit' => $this->price_unit,
            'imageUrl' => $primaryImage,
            'featured' => (bool) $this->featured,
            'isUserCreated' => $authenticatedUserId !== null && $this->user_id === $authenticatedUserId,
            'createdAt' => $this->created_at?->toDateString() ?? now()->toDateString(),
            'seller' => [
                'id' => $this->user?->id ?? $this->user_id,
                'name' => $this->user?->full_name ?? 'VYBORA Member',
                'city' => $this->user?->city ?? $this->city,
                'memberSince' => $this->user?->created_at?->format('Y') ?? date('Y'),
                'responseNote' => 'Listed on VYBORA Marketplace',
            ],
        ];
    }
}
