<?php

namespace App\Http\Controllers;

use App\Http\Requests\AddToCollectionRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;

class CollectionController extends Controller
{
    public function index()
    {
        return MediaResource::collection(auth('api')->user()->media()->orderBy('media.id')->get());
    }

    public function store(AddToCollectionRequest $request)
    {
        $user = auth('api')->user();
        $mediaId = $request->validated('media_id');

        if ($user->media()->where('media.id', $mediaId)->exists()) {
            return response()->json(['message' => 'Media sudah ada di koleksi'], 409);
        }

        $user->media()->attach($mediaId);

        return response()->json(['message' => 'Media berhasil ditambahkan ke koleksi'], 201);
    }

    public function destroy(Media $media)
    {
        $user = auth('api')->user();

        if (! $user->media()->where('media.id', $media->id)->exists()) {
            return response()->json(['message' => 'Media tidak ada di koleksi'], 404);
        }

        $user->media()->detach($media->id);

        return response()->json(['message' => 'Media berhasil dihapus dari koleksi']);
    }
}
