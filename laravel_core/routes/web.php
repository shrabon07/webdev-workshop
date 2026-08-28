<?php

use Illuminate\Support\Facades\Route;

Route::get('/', fn () => response()->json(['app' => 'Shrabon WebDev Workshop API', 'status' => 'ok']));