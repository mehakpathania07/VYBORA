<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Subcategory;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $catalog = [
            [
                'slug' => 'electronics',
                'name' => 'Electronics',
                'description' => 'Laptops, cameras, audio gear & studio monitors',
                'accent_color' => 'lavender',
                'subcategories' => [
                    'Laptops & Computers',
                    'Cameras & Lenses',
                    'Audio & Headphones',
                    'Gaming Consoles',
                    'Monitors & Accessories',
                ],
            ],
            [
                'slug' => 'mobiles',
                'name' => 'Mobiles',
                'description' => 'Smartphones, tablets, wearables & accessories',
                'accent_color' => 'coral',
                'subcategories' => [
                    'Smartphones',
                    'Tablets & iPads',
                    'Smartwatches',
                    'Chargers & Cases',
                ],
            ],
            [
                'slug' => 'vehicles',
                'name' => 'Vehicles',
                'description' => 'Motorcycles, cars, scooters & electric rides',
                'accent_color' => 'violet',
                'subcategories' => [
                    'Motorcycles',
                    'Cars',
                    'Scooters',
                    'Electric Two-Wheelers',
                    'Spare Parts',
                ],
            ],
            [
                'slug' => 'fashion',
                'name' => 'Fashion',
                'description' => 'Apparel, footwear, watches & vintage finds',
                'accent_color' => 'coral',
                'subcategories' => [
                    'Outerwear & Jackets',
                    'Footwear',
                    'Watches & Eyewear',
                    'Ethnic & Occasion Wear',
                    'Bags & Luggage',
                ],
            ],
            [
                'slug' => 'home-furniture',
                'name' => 'Home & Furniture',
                'description' => 'Solid wood furniture, lighting & kitchenware',
                'accent_color' => 'lavender',
                'subcategories' => [
                    'Study & Office Desks',
                    'Sofas & Seating',
                    'Kitchen Appliances',
                    'Lighting & Decor',
                    'Storage & Shelving',
                ],
            ],
            [
                'slug' => 'property',
                'name' => 'Property',
                'description' => 'Apartments for rent, studio spaces & flats',
                'accent_color' => 'violet',
                'subcategories' => [
                    'Apartments for Rent',
                    'Shared Flats & Rooms',
                    'Commercial & Studios',
                    'Houses for Sale',
                ],
            ],
            [
                'slug' => 'services',
                'name' => 'Services',
                'description' => 'Design, home repair, photography & consulting',
                'accent_color' => 'lavender',
                'subcategories' => [
                    'Design & Creative',
                    'Home Maintenance',
                    'Photography & Video',
                    'Fitness & Wellness',
                    'Tech & Repairs',
                ],
            ],
            [
                'slug' => 'books-education',
                'name' => 'Books & Education',
                'description' => 'Tutoring, exam prep, textbooks & courses',
                'accent_color' => 'coral',
                'subcategories' => [
                    'Academic Tutoring',
                    'University Textbooks',
                    'Competitive Exam Guides',
                    'Music & Language Lessons',
                ],
            ],
            [
                'slug' => 'sports-hobbies',
                'name' => 'Sports & Hobbies',
                'description' => 'Bicycles, musical instruments & outdoor gear',
                'accent_color' => 'violet',
                'subcategories' => [
                    'Bicycles & Cycling',
                    'Musical Instruments',
                    'Gym & Fitness Gear',
                    'Art & Craft Supplies',
                ],
            ],
            [
                'slug' => 'others',
                'name' => 'Others',
                'description' => 'Collectibles, vintage pieces & niche gear',
                'accent_color' => 'lavender',
                'subcategories' => [
                    'Collectibles',
                    'Pet Supplies',
                    'Event Equipment',
                    'Miscellaneous',
                ],
            ],
        ];

        foreach ($catalog as $entry) {
            $category = Category::updateOrCreate(
                ['slug' => $entry['slug']],
                [
                    'name' => $entry['name'],
                    'description' => $entry['description'],
                    'accent_color' => $entry['accent_color'],
                ]
            );

            foreach ($entry['subcategories'] as $subName) {
                Subcategory::updateOrCreate(
                    [
                        'category_id' => $category->id,
                        'slug' => Str::slug($subName),
                    ],
                    [
                        'name' => $subName,
                    ]
                );
            }
        }
    }
}
