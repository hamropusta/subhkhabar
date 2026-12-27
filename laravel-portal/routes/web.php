<?php

use App\Http\Controllers\Admin\AdminController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\PortalController;
use Illuminate\Support\Facades\Route;

// Public Portal Routes
Route::get('/', [PortalController::class, 'home'])->name('home');
Route::get('/news/{slug}', [PortalController::class, 'article'])->name('article.show');
Route::get('/category/{slug}', [PortalController::class, 'category'])->name('category.show');
Route::get('/search', [PortalController::class, 'search'])->name('search');
Route::get('/policy/{slug}', [PortalController::class, 'policy'])->name('policy.show');
Route::get('/local-bodies', [PortalController::class, 'localBodies'])->name('local');
Route::get('/cultures', [PortalController::class, 'cultures'])->name('cultures');
Route::get('/unicode', [PortalController::class, 'unicode'])->name('unicode');
Route::get('/calendar', [PortalController::class, 'calendar'])->name('calendar');
Route::get('/games', [PortalController::class, 'games'])->name('games');
Route::post('/subscribe', [PortalController::class, 'subscribe'])->name('subscribe');

// Authentication Routes
Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login']);
    Route::get('/register', [AuthController::class, 'showRegister'])->name('register');
    Route::post('/register', [AuthController::class, 'register']);
});
Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth')->name('logout');

// Authenticated Reader Routes (Comments & Personal Calendar Events)
Route::middleware('auth')->group(function () {
    Route::post('/articles/{article}/comments', [PortalController::class, 'storeComment'])->name('comments.store');
    Route::post('/calendar/events', [PortalController::class, 'storeEvent'])->name('calendar.events.store');
    Route::patch('/calendar/events/{event}/toggle', [PortalController::class, 'toggleEvent'])->name('calendar.events.toggle');
    Route::delete('/calendar/events/{event}', [PortalController::class, 'destroyEvent'])->name('calendar.events.destroy');
    Route::get('/account/password', [PortalController::class, 'showPasswordForm'])->name('password.form');
    Route::post('/account/password', [PortalController::class, 'updatePassword'])->name('password.update');
});

// Admin CMS Routes (Role-protected via EnsureAdmin middleware)
Route::middleware(['auth', 'admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', [AdminController::class, 'dashboard'])->name('dashboard');
    Route::get('/articles/create', [AdminController::class, 'createArticle'])->name('articles.create');
    Route::post('/articles', [AdminController::class, 'storeArticle'])->name('articles.store');
    Route::get('/articles/{article}/edit', [AdminController::class, 'editArticle'])->name('articles.edit');
    Route::put('/articles/{article}', [AdminController::class, 'updateArticle'])->name('articles.update');
    Route::delete('/articles/{article}', [AdminController::class, 'destroyArticle'])->name('articles.destroy');

    Route::post('/categories', [AdminController::class, 'storeCategory'])->name('categories.store');
    Route::delete('/categories/{category}', [AdminController::class, 'destroyCategory'])->name('categories.destroy');

    Route::post('/cultures', [AdminController::class, 'storeCulture'])->name('cultures.store');

    Route::post('/ads', [AdminController::class, 'storeAd'])->name('ads.store');
    Route::delete('/ads/{ad}', [AdminController::class, 'destroyAd'])->name('ads.destroy');

    Route::post('/authors', [AdminController::class, 'storeAuthor'])->name('authors.store');
    Route::delete('/authors/{author}', [AdminController::class, 'destroyAuthor'])->name('authors.destroy');
    Route::post('/users/{user}/password', [AdminController::class, 'resetUserPassword'])->name('users.password');

    Route::post('/media', [AdminController::class, 'storeMedia'])->name('media.store');
    Route::delete('/media/{media}', [AdminController::class, 'destroyMedia'])->name('media.destroy');

    Route::post('/settings', [AdminController::class, 'updateSettings'])->name('settings.update');
    Route::post('/import-legacy', [AdminController::class, 'importLegacySql'])->name('import.legacy');
});
