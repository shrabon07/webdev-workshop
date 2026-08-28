<?php

namespace Database\Seeders;

use App\Models\Service;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Admin account
        User::updateOrCreate(
            ['email' => 'admin@shrabon.dev'],
            [
                'name' => 'Shrabon (Admin)',
                'password' => Hash::make('password'),
                'is_admin' => true,
                'is_verified' => true,
                'verification_method' => 'email',
                'email_verified_at' => now(),
                'preferred_lang' => 'en',
                'avatar_color' => '#A78BFA',
            ]
        );

        $this->seedServices();
    }

    private function seedServices(): void
    {
        $services = [
            [
                'title' => 'Custom Website',
                'title_bn' => 'কাস্টম ওয়েবসাইট',
                'slug' => 'custom-website',
                'description' => 'A tailor-made, conversion-focused website built from scratch for your business.',
                'description_bn' => 'আপনার ব্যবসার জন্য স্ক্র্যাচ থেকে তৈরি করা একটি কনভার্সন-কেন্দ্রিক ওয়েবসাইট।',
                'pricing_model' => 'starting_from',
                'price' => 15000,
                'category' => 'Website',
                'category_bn' => 'ওয়েবসাইট',
                'icon' => 'globe',
                'gradient' => 'from-cyan-400 to-blue-500',
                'features' => ['Custom design', '2 languages', 'SEO ready', 'Analytics'],
                'features_bn' => ['কাস্টম ডিজাইন', '২টি ভাষা', 'SEO প্রস্তুত', 'অ্যানালিটিক্স'],
                'perks' => ['Free 1-month support', 'Mobile-first'],
                'sort' => 1,
            ],
            [
                'title' => 'SaaS Platform',
                'title_bn' => 'সাস প্ল্যাটফর্ম',
                'slug' => 'saas-platform',
                'description' => 'A full Subscription-as-a-Service platform with billing, dashboards, and multi-user roles.',
                'description_bn' => 'বিলিং, ড্যাশবোর্ড ও মাল্টি-ইউজার রোলসহ সম্পূর্ণ সাবস্ক্রিপশন প্ল্যাটফর্ম।',
                'pricing_model' => 'starting_from',
                'price' => 60000,
                'category' => 'SaaS',
                'category_bn' => 'সাস',
                'icon' => 'rocket',
                'gradient' => 'from-violet-400 to-fuchsia-500',
                'features' => ['User roles', 'Payments', 'Admin panel', 'API'],
                'features_bn' => ['ইউজার রোল', 'পেমেন্ট', 'অ্যাডমিন প্যানেল', 'এপিআই'],
                'perks' => ['Deployment included', '1-month support'],
                'sort' => 2,
            ],
            [
                'title' => 'Portfolio',
                'title_bn' => 'পোর্টফোলিও',
                'slug' => 'professional-portfolio',
                'description' => 'A stunning personal portfolio that lands you clients and showcases your best work.',
                'description_bn' => 'একটি চমৎকার পোর্টফোলিও যা ক্লায়েন্ট আনবে এবং আপনার সেরা কাজ দেখাবে।',
                'pricing_model' => 'fixed',
                'price' => 8000,
                'category' => 'Portfolio',
                'category_bn' => 'পোর্টফোলিও',
                'icon' => 'briefcase',
                'gradient' => 'from-pink-400 to-rose-500',
                'features' => ['Gallery', 'Contact form', 'Resume', 'Fast load'],
                'features_bn' => ['গ্যালারি', 'যোগাযোগ ফর্ম', 'রেজুমে', 'দ্রুত লোড'],
                'perks' => ['Free domain setup', 'SSL'],
                'sort' => 3,
            ],
        ];

        foreach ($services as $service) {
            Service::updateOrCreate(['slug' => $service['slug']], $service);
        }
    }
}
