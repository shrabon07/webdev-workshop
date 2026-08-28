<?php

use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;

define('LARAVEL_START', microtime(true));

/*
|--------------------------------------------------------------------------
| INFINITYFREE ADAPTED INDEX
|--------------------------------------------------------------------------
|
| Standard Laravel expects the public files to live INSIDE the application
| directory. On InfinityFree (shared hosting) the document root must contain
| index.php + .htaccess directly, and the core app files sit in a sibling
| folder. Here we redirect every path into the `laravel_core/` application
| by pointing autoload at ../laravel_core/vendor and bootstrap at
| ../laravel_core/bootstrap. The absolute APP_BASE_PATH is detected from the
| realpath of this file so it works regardless of the webroot location.
|
*/

$coreRoot = __DIR__ . '/../laravel_core';

require $coreRoot . '/vendor/autoload.php';

/*
| APP_BASE_PATH must be an absolute path so Laravel can locate
| config/, routes/, app/ etc. We compute it from the real document root.
*/
$app = require $coreRoot . '/bootstrap/app.php';

// Force Laravel to resolve storage paths against our core directory.
$app->useStoragePath($coreRoot . '/storage');
$app->useDatabasePath($coreRoot . '/database');

$kernel = $app->make(Kernel::class);

$response = $kernel->handle(
    $request = Request::capture()
)->send();

$kernel->terminate($request, $response);
