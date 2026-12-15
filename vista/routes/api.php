<?php

use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login']);
Route::get('/users', [AuthController::class, 'users']);
Route::post('/registration', [AuthController::class, 'registration']);
Route::get('/roles', [AuthController::class, 'allroles']);
Route::get('/vehicles', [AuthController::class, 'vehicles']);
Route::get('/trips', [AuthController::class, 'trips']);
Route::get('/services', [AuthController::class, 'services']);
Route::post('/deletevehicle', [AuthController::class, 'deletevehicle']);
Route::post('/deleteuser', [AuthController::class, 'deleteuser']);
Route::get('/vehicle', [AuthController::class, 'vehicle']);
Route::post('/modifyvehicle', [AuthController::class, 'modifyvehicle']);
Route::get('/vehiclecategories', [AuthController::class, 'vehiclecategories']);
Route::get('/parking-spots', [AuthController::class, 'parkingspots']);
Route::get('/parking-lots', [AuthController::class, 'parkinglots']);
Route::get('/parking-categories', [AuthController::class, 'parkingcategories']);
Route::post('/addvehicle', [AuthController::class, 'addvehicle']);
Route::get('/employee', [AuthController::class, 'employee']);
Route::post('/modifyuser', [AuthController::class, 'modifyuser']);
Route::get('/licensecategories', [AuthController::class, 'licensecategories']);

// vegett utvonalak, csak bejelenkezes utan valnak elerhetove
Route::middleware('auth:sanctum')->group(function () {  
    Route::get('/user', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::middleware('admin')->group(function () {
        Route::get('/admin/test', function () {
            return response()->json(['message' => 'Admin vagy, a belépés engedélyezett.']);
        });
    });
});
