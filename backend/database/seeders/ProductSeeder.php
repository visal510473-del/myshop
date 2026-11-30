<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Product;
use App\Models\Category;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $category = Category::firstOrCreate(
            ['name' => 'Shoes']
        );

        Product::firstOrCreate(
            ['name' => 'Nike Air Max'],
            [
                'category_id' => $category->id,
                'description' => 'Comfortable running shoes',
                'price' => 89.99,
                'stock' => 20,
                'image' => 'https://placehold.co/600x600?text=Nike+Air+Max',
            ]
        );

        Product::firstOrCreate(
            ['name' => 'Adidas Ultraboost'],
            [
                'category_id' => $category->id,
                'description' => 'Premium running shoes',
                'price' => 120.00,
                'stock' => 15,
                'image' => 'https://placehold.co/600x600?text=Adidas',
            ]
        );

        Product::firstOrCreate(
            ['name' => 'Puma Sneakers'],
            [
                'category_id' => $category->id,
                'description' => 'Casual sneakers',
                'price' => 65.00,
                'stock' => 30,
                'image' => 'https://placehold.co/600x600?text=Puma',
            ]
        );
    }
}
