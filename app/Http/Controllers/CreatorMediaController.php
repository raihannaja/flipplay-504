<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMediaRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Storage;

class CreatorMediaController extends Controller
{
    public function index(Request $request)
    {
        $media = Media::with('users')
            ->search($request->query('search'))
            ->ofType($request->query('type'))
            ->orderByDesc('id')
            ->paginate(10);

        return MediaResource::collection($media);
    }

    public function show(Media $media)
    {
        return new MediaResource($media->load('users'));
    }

    public function store(StoreMediaRequest $request)
    {
        $data = Arr::except($request->validated(), ['thumbnail']);

        if ($request->hasFile('thumbnail')) {
            $data['thumbnail'] = $request->file('thumbnail')->store('thumbnails', 'public');
        }

        $media = Media::create($data);

        return (new MediaResource($media->load('users')))->response()->setStatusCode(201);
    }

    public function update(StoreMediaRequest $request, Media $media)
    {
        $data = Arr::except($request->validated(), ['thumbnail']);

        if ($request->hasFile('thumbnail')) {
            $this->deleteThumbnail($media);
            $data['thumbnail'] = $request->file('thumbnail')->store('thumbnails', 'public');
        }

        $media->update($data);

        return new MediaResource($media->load('users'));
    }

    public function destroy(Media $media)
    {
        $this->deleteThumbnail($media);
        $media->delete();

        return response()->json(['message' => 'Media berhasil dihapus']);
    }

    private function deleteThumbnail(Media $media): void
    {
        if ($media->thumbnail) {
            Storage::disk('public')->delete($media->thumbnail);
        }
    }
}
