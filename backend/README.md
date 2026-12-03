# VYBORA Marketplace — Laravel PHP & MySQL Backend

This directory contains the organized Laravel REST API, Eloquent models, MySQL migrations, validation rules, Sanctum token authentication, ownership authorization, and category seeders for **VYBORA**.

## Architecture Overview

- `routes/api.php` — Public & `auth:sanctum` protected REST endpoints
- `app/Http/Controllers/Api/`
  - `AuthController.php` — Registration, Login, Logout, Password Reset request, Profile update
  - `CategoryController.php` — Categories & subcategories feed
  - `ListingController.php` — Filterable catalog, Listing details, My Listings, Post Ad, Edit Listing, Status toggle, Delete Listing (with strict `403` owner check)
  - `WishlistController.php` — User-scoped Wishlist retrieval & toggle
- `app/Models/` — Eloquent ORM models & relationships (`User`, `Category`, `Subcategory`, `Listing`, `ListingImage`, `Wishlist`)
- `database/migrations/` — MySQL schema with foreign keys & indexes
- `database/seeders/` — Seeds all 10 marketplace categories and their subcategories

## Setup Instructions

1. Create or initialize a Laravel 11+ project with Laravel Sanctum installed:
   ```bash
   composer create-project laravel/laravel vybora-api
   cd vybora-api
   composer require laravel/sanctum
   php artisan install:api
   ```
2. Copy the files from `/backend/app`, `/backend/config/cors.php`, `/backend/database`, and `/backend/routes/api.php` into the Laravel project.
3. Configure `.env` using `/backend/.env.example` with your MySQL credentials (`DB_DATABASE=vybora_marketplace`).
4. Run migrations and category seeders:
   ```bash
   php artisan migrate --seed
   php artisan storage:link
   php artisan serve --port=8000
   ```
5. Connect the React frontend by setting `VITE_API_BASE_URL=http://localhost:8000/api` in the root `.env` file.

## API Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register user & issue Sanctum token |
| `POST` | `/api/auth/login` | Public | Authenticate user & issue Sanctum token |
| `POST` | `/api/auth/forgot-password` | Public | Trigger password reset email |
| `POST` | `/api/auth/logout` | Sanctum | Revoke current access token |
| `PUT` | `/api/account/profile` | Sanctum | Update authenticated user's profile |
| `GET` | `/api/categories` | Public | List all categories & subcategories |
| `GET` | `/api/listings` | Public | Filter, search & sort active listings |
| `GET` | `/api/listings/{listing}` | Public | Retrieve single listing detail |
| `GET` | `/api/my-listings` | Sanctum | List ads owned by authenticated user |
| `POST` | `/api/listings` | Sanctum | Create a new product or service ad |
| `PUT` | `/api/listings/{listing}` | Sanctum | Update user's own listing |
| `PATCH` | `/api/listings/{listing}/status` | Sanctum | Change status (`active`, `paused`, `sold`) |
| `DELETE` | `/api/listings/{listing}` | Sanctum | Delete user's own listing |
| `GET` | `/api/wishlist` | Sanctum | Retrieve authenticated user's wishlist |
| `POST` | `/api/wishlist/toggle` | Sanctum | Add or remove listing from wishlist |
