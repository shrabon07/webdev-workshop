<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;

abstract class ApiController extends Controller
{
    /**
     * Holds the user locale resolved from the request (lang query / header).
     */
    protected string $locale = 'en';

    protected function resolveLocale()
    {
        $requested = request('lang') ?: request()->header('Accept-Language');

        if (is_string($requested) && str_starts_with(strtolower($requested), 'bn')) {
            $this->locale = 'bn';
        } elseif (is_string($requested) && in_array(strtolower($requested), ['bn', 'bng', 'bangla', 'bn-BD'], true)) {
            $this->locale = 'bn';
        } else {
            $this->locale = 'en';
        }

        return $this->locale;
    }

    protected function localized(array $en, array $bn)
    {
        return $this->locale === 'bn' && ! empty($bn) ? $bn : $en;
    }
}
