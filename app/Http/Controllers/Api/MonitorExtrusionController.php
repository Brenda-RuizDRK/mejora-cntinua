<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ReporteProcesoExtrude;
use Illuminate\Http\Request;

class MonitorExtrusionController extends Controller
{
    public function procesos()
    {
        $procesos = ReporteProcesoExtrude::with([
            'etiquetaProduccion.producto2:id,nombre,clave',
            'acciones' => fn ($query) => $query->latest('id'),
        ])->where('status', 'Activo')->latest('id')->get()->map(function ($reporte) {
            $producto = $reporte->etiquetaProduccion?->producto2;
            $accion = $reporte->acciones->first();
            return [
                'id' => $reporte->id, 'producto_etiqueta_id' => $reporte->producto_etiqueta_id,
                'clave' => $producto?->clave ?? 'Sin clave', 'nombre' => $producto?->nombre ?? 'Sin nombre',
                'maquina' => $reporte->maquina, 'orden' => $reporte->orden, 'lote' => $reporte->lote,
                'fecha' => $reporte->fecha, 'hora' => $reporte->hora, 'formulas_totales' => $reporte->formulas_totales,
                'kilos' => $reporte->kg_formula, 'status' => $reporte->status,
                'accion_actual' => $accion?->accion, 'formula_actual' => $accion?->no_formula,
                'operador_actual' => $accion?->operador, 'accion_actual_id' => $accion?->id,
            ];
        });
        return response()->json(['procesos' => $procesos->values(), 'por_maquina' => $procesos->groupBy('maquina')]);
    }

    public function acciones(Request $request)
    {
        $maquina = $request->query('maquina', 'EXT54-II');
        $reportes = ReporteProcesoExtrude::with(['acciones' => fn ($query) => $query->orderBy('id')])
            ->where('maquina', $maquina)->where('status', 'Activo')->latest('id')->get();
        $acciones = $reportes->flatMap(fn ($reporte) => $reporte->acciones->map(fn ($accion) => [
            ...$accion->toArray(), 'proceso_id' => $reporte->id, 'proceso_orden' => $reporte->orden,
            'proceso_lote' => $reporte->lote, 'proceso_formula' => $reporte->formulas_totales,
        ]))->sortBy('id')->values();
        return response()->json(['success' => true, 'maquina' => $maquina, 'acciones' => $acciones]);
    }
}
