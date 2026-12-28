<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class CreatorSeeder extends Seeder
{
    public function run(): void
    {
        if (User::where('email', 'creator@flipplay.test')->exists()) {
            return;
        }

        User::forceCreate([
            'name' => 'Creator FlipPlay',
            'email' => 'creator@flipplay.test',
            'password' => 'password',
            'role' => 'creator',
        ]);
    }
}
