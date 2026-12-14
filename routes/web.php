<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\Api\UsuarioController;
use App\Http\Controllers\Api\ExtruisionController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\Api\ReporteProcesoExtrusionController;
use App\Http\Controllers\Api\SupExtrusorController;
use App\Http\Controllers\Api\DashborthExtrudeController;


Route::get('/', function () {
    return redirect()->route('login');
});

Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
Route::post('/login', [AuthController::class, 'login']);
Route::post('/logout', [AuthController::class, 'logout'])->name('logout');
Route::get('/productos-etiqueta', [ReporteProcesoExtrusionController::class, 'productos']);
// Rutas protegidas
Route::middleware('auth')->group(function () {
    Route::get('/reportes/extrusion', [\App\Http\Controllers\ReportesExtrusionController::class, 'index'])->name('reportes.extrusion');
    Route::get('/usuarios', [UsuarioController::class, 'index'])->name('usuarios.index');
    Route::post('/usuarios', [UsuarioController::class, 'store'])->name('usuarios.store');
    Route::patch('/usuarios/{usuario}', [UsuarioController::class, 'update'])->name('usuarios.update');
    Route::patch('/usuarios/{usuario}/rol', [UsuarioController::class, 'updateRole'])->name('usuarios.rol.update');
    Route::get('/extruion', [ExtruisionController::class, 'index'])->name('extrusion.index');
    Route::get('/extruion', [ExtruisionController::class, 'index'])->name('extrusion.index');
    Route::get('/extrusion/54_2', [ExtruisionController::class, 'view54_2'])->name('extrusion.view54_2');
    Route::get('/extrusion/maquina/{slug}', [ExtruisionController::class, 'viewMaquina'])->name('extrusion.maquina');
    Route::get('/extrusion/maquina/{slug}/productos', [ReporteProcesoExtrusionController::class, 'productosPorMaquina'])->name('extrusion.maquina.productos');

    
  
    Route::post('/reporte-proceso-extrude', [ReporteProcesoExtrusionController::class, 'store']);

 Route::get('/reporte-proceso-extrude/{id}/acciones', [ReporteProcesoExtrusionController::class, 'acciones'])
    ->name('reporte.extrude.acciones');


Route::post('/reporte-proceso-extrude/accion', [ReporteProcesoExtrusionController::class, 'storeAccion']);
Route::put('/reporte-proceso-extrude/accion/{id}/cerrar', [ReporteProcesoExtrusionController::class, 'cerrarAccion']);
Route::get('/reporte-proceso-extrude/{id}/acciones-json', [ReporteProcesoExtrusionController::class, 'obtenerAcciones']);

Route::get('/reporte-proceso-extrude/historial', [ReporteProcesoExtrusionController::class, 'indexAcciones'])
    ->name('reporte.extrude.historial');
Route::get('/productos-ext54', [ReporteProcesoExtrusionController::class, 'productosEXT54']);
Route::put('/reporte-proceso-extrude/{id}/finalizar', [ReporteProcesoExtrusionController::class, 'finalizarProceso']);
Route::get('/extrusion/acciones/export', [ReporteProcesoExtrusionController::class, 'exportAcciones'])->name('extrusion.acciones.export');
Route::get('/reporte-proceso-extrude/{id}/ultima-accion', [ReporteProcesoExtrusionController::class, 'ultimaAccion']);
Route::get('/reporte-proceso-extrude/{id}/accion-pasada', [ReporteProcesoExtrusionController::class, 'accionPasada']);
Route::put('/reporte-proceso-extrude/accion/{id}', [ReporteProcesoExtrusionController::class, 'updateAccion']);
Route::delete('/reporte-proceso-extrude/accion/{id}', [ReporteProcesoExtrusionController::class, 'eliminarAccion']);
Route::get('/extruion-report', [SupExtrusorController::class, 'index'])->name('supextrude.index');


// Rutas para el dashboard de extrusión
Route::get('/dashboard/extrusion', [DashborthExtrudeController::class, 'dashborthExtrude'])->name('dashboard.extrusion');
//
Route::get('/reporte-proceso-extrude/acciones/ext54', 
    [ExtruisionController::class, 'accionesPorMaquinaEXT54']);

});

Route::get('/dashboard', function () {
    return Inertia::render('Dashboard');
})->middleware('auth')->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/extrusion/procesos', [\App\Http\Controllers\Api\MonitorExtrusionController::class, 'procesos']);
    Route::get('/extrusion/acciones-activas', [\App\Http\Controllers\Api\MonitorExtrusionController::class, 'acciones']);
});

Route::get('/aviso-privacidad', function () { return Inertia::render('AvisoPrivacidad'); })->name('aviso.privacidad');
