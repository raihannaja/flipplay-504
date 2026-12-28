<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CollectionController;
use App\Http\Controllers\CreatorMediaController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);

    Route::middleware('auth:api')->group(function () {
        Route::get('me', [AuthController::class, 'me']);
        Route::post('logout', [AuthController::class, 'logout']);
    });
});

Route::get('media', [MediaController::class, 'index']);
Route::get('media/{media}', [MediaController::class, 'show']);

Route::middleware('auth:api')->group(function () {
    Route::get('users', [UserController::class, 'index']);
    Route::get('users/{user}', [UserController::class, 'show']);

    Route::get('me/collection', [CollectionController::class, 'index']);
    Route::post('me/collection', [CollectionController::class, 'store']);
    Route::delete('me/collection/{media}', [CollectionController::class, 'destroy']);

    Route::middleware('role:creator')->prefix('creator')->group(function () {
        Route::apiResource('media', CreatorMediaController::class)
            ->parameters(['media' => 'media'])
            ->names('creator.media');
    });
});
