<?php

namespace App\Http\Controllers\Api;

use App\Models\Service;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class ServiceController extends ApiController
{
    /** PUBLIC: list active services, optionally filtered by category, localized. */
    public function index(Request $request): JsonResponse
    {
        $this->resolveLocale();

        $query = Service::where('is_active', true)->orderBy('sort')->orderBy('id');

        if ($request->filled('category')) {
            $query->where(fn ($q) => $q->where('category', $request->category)
                ->orWhere('category_bn', $request->category));
        }

        $services = $query->get()->map(fn (Service $s) => $this->shape($s));

        return response()->json(['services' => $services]);
    }

    /** PUBLIC: single service by slug. */
    public function show(Request $request, string $slug): JsonResponse
    {
        $this->resolveLocale();

        $service = Service::where('slug', $slug)->where('is_active', true)->firstOrFail();

        return response()->json(['service' => $this->shape($service)]);
    }

    /** PUBLIC: categories for the filter chips. */
    public function categories(): JsonResponse
    {
        $this->resolveLocale();

        $categories = Service::where('is_active', true)
            ->get()
            ->map(fn (Service $s) => ['en' => $s->category, 'bn' => $s->category_bn])
            ->filter(fn ($c) => $c['en'])
            ->unique('en')
            ->values();

        return response()->json(['categories' => $categories]);
    }

    /** ADMIN: store a bilingual service. */
    public function store(Request $request): JsonResponse
    {
        $v = Validator::make($request->all(), [
            'title' => ['required', 'string', 'max:191'],
            'title_bn' => ['nullable', 'string', 'max:191'],
            'description' => ['required', 'string'],
            'description_bn' => ['nullable', 'string'],
            'pricing_model' => ['required', 'in:fixed,starting_from'],
            'price' => ['required', 'numeric', 'min:0'],
            'currency' => ['nullable', 'string', 'max:10'],
            'category' => ['nullable', 'string', 'max:100'],
            'category_bn' => ['nullable', 'string', 'max:100'],
            'icon' => ['nullable', 'string', 'max:50'],
            'gradient' => ['nullable', 'string', 'max:50'],
            'features' => ['nullable', 'array'],
            'features_bn' => ['nullable', 'array'],
            'is_active' => ['nullable', 'boolean'],
            'sort' => ['nullable', 'integer'],
        ]);

        if ($v->fails()) {
            return response()->json(['errors' => $v->errors()], 422);
        }

        $data = $v->validated();
        $data['slug'] = Str::slug($data['title']) . '-' . Str::lower(Str::random(4));
        $data['features'] = $data['features'] ?? [];
        $data['features_bn'] = $data['features_bn'] ?? [];
        $data['currency'] = $data['currency'] ?? 'BDT';

        $service = Service::create($data);

        return response()->json(['service' => $service, 'message' => 'Service created.'], 201);
    }

    /** ADMIN: update a bilingual service. */
    public function update(Request $request, int $id): JsonResponse
    {
        $service = Service::findOrFail($id);

        $v = Validator::make($request->all(), [
            'title' => ['sometimes', 'string', 'max:191'],
            'title_bn' => ['nullable', 'string', 'max:191'],
            'description' => ['sometimes', 'string'],
            'description_bn' => ['nullable', 'string'],
            'pricing_model' => ['sometimes', 'in:fixed,starting_from'],
            'price' => ['sometimes', 'numeric', 'min:0'],
            'currency' => ['nullable', 'string', 'max:10'],
            'category' => ['nullable', 'string', 'max:100'],
            'category_bn' => ['nullable', 'string', 'max:100'],
            'icon' => ['nullable', 'string', 'max:50'],
            'gradient' => ['nullable', 'string', 'max:50'],
            'features' => ['nullable', 'array'],
            'features_bn' => ['nullable', 'array'],
            'is_active' => ['nullable', 'boolean'],
            'sort' => ['nullable', 'integer'],
        ]);

        if ($v->fails()) {
            return response()->json(['errors' => $v->errors()], 422);
        }

        $service->update($v->validated());

        return response()->json(['service' => $service, 'message' => 'Service updated.']);
    }

    /** ADMIN: delete a service. */
    public function destroy(int $id): JsonResponse
    {
        Service::findOrFail($id)->delete();

        return response()->json(['message' => 'Service deleted.']);
    }

    /** ADMIN: list all services incl. inactive, for the CRUD table. */
    public function adminIndex(): JsonResponse
    {
        $services = Service::orderByDesc('created_at')->get();

        return response()->json(['services' => $services]);
    }

    private function shape(Service $s): array
    {
        $bn = $this->locale === 'bn';

        return [
            'id' => $s->id,
            'title' => $bn && $s->title_bn ? $s->title_bn : $s->title,
            'title_en' => $s->title,
            'title_bn' => $s->title_bn,
            'slug' => $s->slug,
            'description' => $bn && $s->description_bn ? $s->description_bn : $s->description,
            'pricing_model' => $s->pricing_model,
            'price' => $s->price,
            'currency' => $s->currency,
            'category' => $bn && $s->category_bn ? $s->category_bn : $s->category,
            'icon' => $s->icon,
            'gradient' => $s->gradient,
            'features' => $bn && ! empty($s->features_bn) ? $s->features_bn : ($s->features ?? []),
            'perks' => $s->perks ?? [],
            'is_active' => $s->is_active,
        ];
    }
}
