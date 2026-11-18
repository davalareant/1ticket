<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@1tiket.test'],
            [
                'name' => 'Administrator 1Tiket',
                'phone' => '081198765432',
                'role' => 'admin',
                'password' => Hash::make('password'),
            ]
        );

        User::updateOrCreate(
            ['email' => 'admin@1tiket.com'],
            [
                'name' => 'Administrator 1Tiket',
                'phone' => '081198765433',
                'role' => 'admin',
                'password' => Hash::make('Admin123!'),
            ]
        );
    }
}
