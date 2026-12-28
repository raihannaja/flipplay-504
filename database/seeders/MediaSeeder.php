<?php

namespace Database\Seeders;

use App\Models\Media;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MediaSeeder extends Seeder
{
    public function run(): void
    {
        $items = [
            ['Goblin', 'Drama', 'Fantasy', 2016, 8.6, 16, null],
            ['Reply 1988', 'Drama', 'Family', 2015, 9.2, 20, null],
            ['Hospital Playlist', 'Drama', 'Medical', 2020, 8.8, 12, null],
            ['Parasite', 'Film', 'Thriller', 2019, 8.5, null, 132],
            ['Your Name', 'Film', 'Romance', 2016, 8.4, null, 106],
            ['Crash Landing on You', 'Drama', 'Romance', 2019, 8.7, 16, null],
            ['Itaewon Class', 'Drama', 'Drama', 2020, 8.2, 16, null],
            ['Vincenzo', 'Drama', 'Crime', 2021, 8.4, 20, null],
            ['Descendants of the Sun', 'Drama', 'Romance', 2016, 8.2, 16, null],
            ['My Mister', 'Drama', 'Drama', 2018, 8.9, 16, null],
            ['Extraordinary Attorney Woo', 'Drama', 'Legal', 2022, 8.6, 16, null],
            ['Business Proposal', 'Drama', 'Comedy', 2022, 8.1, 12, null],
            ['Train to Busan', 'Film', 'Horror', 2016, 7.6, null, 118],
            ['Spirited Away', 'Film', 'Fantasy', 2001, 8.6, null, 125],
            ['Weathering with You', 'Film', 'Romance', 2019, 7.5, null, 112],
            ['Burning', 'Film', 'Mystery', 2018, 7.5, null, 148],
            ['The Handmaiden', 'Film', 'Thriller', 2016, 8.1, null, 145],
            ['A Silent Voice', 'Film', 'Drama', 2016, 8.1, null, 130],
            ['Miss Granny', 'Film', 'Comedy', 2014, 7.3, null, 124],
            ['Extreme Job', 'Film', 'Comedy', 2019, 7.1, null, 111],
        ];

        foreach ($items as [$title, $type, $genre, $year, $rating, $episodes, $duration]) {
            $slug = Str::slug($title);
            $source = database_path("seeders/covers/{$slug}.jpg");
            $thumbnail = null;

            if (File::exists($source)) {
                $thumbnail = "thumbnails/seed-{$slug}.jpg";
                Storage::disk('public')->put($thumbnail, File::get($source));
            }

            Media::updateOrCreate(
                ['title' => $title],
                [
                    'type' => $type,
                    'genre' => $genre,
                    'year' => $year,
                    'rating' => $rating,
                    'episodes' => $episodes,
                    'duration' => $duration,
                    'thumbnail' => $thumbnail,
                ]
            );
        }
    }
}
