<?php
namespace App\Http\Controllers;

use App\Models\ReporteProcesoExtrudeAccion;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ReportesExtrusionController extends Controller
{
    public function index(Request $request)
    {
        $filters = $request->validate([
            'desde' => ['nullable', 'date_format:Y-m-d'],
            'hasta' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:desde'],
            'maquina' => ['nullable', 'string', 'max:100'],
            'producto' => ['nullable', 'string', 'max:100'],
        ]);
        $actions = ReporteProcesoExtrudeAccion::with(['reporteProcesoExtrude:id,maquina,producto_etiqueta_id', 'reporteProcesoExtrude.etiquetaProduccion.producto2:id,nombre,clave'])
            ->whereHas('reporteProcesoExtrude', function ($query) use ($filters) {
                if (!empty($filters['maquina'])) $query->where('maquina', $filters['maquina']);
            })->get();
        $excluded = 0;
        $rows = $actions->filter(function ($action) use ($filters, &$excluded) {
            $raw = trim((string) $action->fecha_inicio);
            $date = null;
            foreach (['!d/m/Y', '!Y-m-d'] as $format) {
                try { $candidate = Carbon::createFromFormat($format, $raw); if ($candidate && $candidate->format($format === '!d/m/Y' ? 'j/n/Y' : 'Y-m-d') === ($format === '!d/m/Y' ? preg_replace_callback('/^(\d+)\/(\d+)\/(\d{4})$/', fn ($m) => (int)$m[1].'/'.(int)$m[2].'/'.$m[3], $raw) : $raw)) { $date = $candidate; break; } } catch (\Throwable $e) {}
            }
            if (!$date) { $excluded++; return false; }
            $day = $date->format('Y-m-d');
            return (empty($filters['desde']) || $day >= $filters['desde']) && (empty($filters['hasta']) || $day <= $filters['hasta']);
        });
        $rows = $rows->filter(function ($action) use ($filters) {
            $product = $action->reporteProcesoExtrude?->etiquetaProduccion?->producto2;
            return empty($filters['producto']) || mb_stripos(($product?->nombre ?? '').' '.($product?->clave ?? ''), $filters['producto']) !== false;
        });
        $dateTime = function ($date, $time) {
            $date = trim((string) $date); $time = trim((string) $time);
            if (!preg_match('/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/', $date, $d) && !preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $date, $d)) return null;
            if (strlen($d[1]) === 4) { $year = (int) $d[1]; $month = (int) $d[2]; $day = (int) $d[3]; }
            else { $day = (int) $d[1]; $month = (int) $d[2]; $year = (int) $d[3]; }
            if (!checkdate($month, $day, $year) || !preg_match('/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/', $time, $t) || (int) $t[1] > 23 || (int) $t[2] > 59 || (isset($t[3]) && (int) $t[3] > 59)) return null;
            return Carbon::create($year, $month, $day, (int) $t[1], (int) $t[2], (int) ($t[3] ?? 0));
        };
        $stops = $rows->filter(fn ($a) => mb_strtolower(trim((string) $a->accion)) === 'paro')->map(function ($a) use ($dateTime) {
            $start = $dateTime($a->fecha_inicio, $a->hora_inicio); $end = $dateTime($a->fecha_final, $a->hora_final);
            $seconds = $start && $end && $end->greaterThanOrEqualTo($start) ? $end->getTimestamp() - $start->getTimestamp() : null;
            return ['maquina' => $a->reporteProcesoExtrude?->maquina ?? 'Sin máquina', 'motivo' => trim((string) $a->paro) ?: 'Sin motivo', 'operador' => $a->operador ?: 'Sin operador', 'inicio' => trim(($a->fecha_inicio ?? '').' '.($a->hora_inicio ?? '')), 'segundos' => $seconds];
        });
        $summary = $rows->groupBy(fn ($action) => $action->reporteProcesoExtrude->maquina ?? 'Sin máquina')->map(fn ($group, $machine) => [
            'maquina' => $machine,
            'acciones' => $group->count(),
            'procesos' => $group->pluck('reporte_proceso_id')->unique()->count(),
            'kilos' => round($group->sum(fn ($action) => is_numeric($action->kilos) ? (float) $action->kilos : 0), 2),
            'paros' => $group->filter(fn ($action) => mb_strtolower(trim((string) $action->accion)) === 'paro')->count(),
            'segundos_paro' => $stops->where('maquina', $machine)->sum('segundos'),
        ])->sortBy('maquina')->values();
        if ($request->query('descargar') === 'csv') {
            return response()->streamDownload(function () use ($rows) {
                $out = fopen('php://output', 'w');
                fwrite($out, "\xEF\xBB\xBF");
                fputcsv($out, ['Extrusor', 'Producto', 'Clave', 'Operador', 'Acción', 'Motivo de paro', 'Fecha inicio', 'Hora inicio', 'Fecha final', 'Hora final', 'Kilos registrados']);
                foreach ($rows as $action) {
                    $product = $action->reporteProcesoExtrude?->etiquetaProduccion?->producto2;
                    $fields = [$action->reporteProcesoExtrude?->maquina, $product?->nombre, $product?->clave, $action->operador, $action->accion, $action->paro, $action->fecha_inicio, $action->hora_inicio, $action->fecha_final, $action->hora_final, $action->kilos];
                    fputcsv($out, array_map(function ($value) { $value = (string) ($value ?? ''); return preg_match('/^[\s]*[=+@-]/u', $value) ? "'".$value : $value; }, $fields));
                }
                fclose($out);
            }, 'reporte-extrusion.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
        }
        return Inertia::render('Extrusion/Reportes', [
            'filters' => $filters,
            'maquinas' => array_values(config('extrusores', [])),
            'summary' => $summary,
            'tipos' => $rows->groupBy(fn ($action) => trim((string) $action->accion) ?: 'Sin acción')->map(fn ($group, $name) => ['nombre' => $name, 'cantidad' => $group->count()])->sortByDesc('cantidad')->values(),
            'excluded' => $excluded,
            'paros' => $stops->sortByDesc(fn ($stop) => $stop['segundos'] ?? -1)->take(10)->values(),
            'paros_sin_duracion' => $stops->whereNull('segundos')->count(),
            'motivos_paro' => $stops->groupBy('motivo')->map(fn ($group, $reason) => [
                'motivo' => $reason,
                'cantidad' => $group->count(),
                'segundos' => $group->sum('segundos'),
                'sin_duracion' => $group->whereNull('segundos')->count(),
            ])->sortByDesc('segundos')->values(),
            'por_producto' => $rows->groupBy(fn ($a) => ($a->reporteProcesoExtrude?->etiquetaProduccion?->producto2?->nombre ?: 'Sin producto').' / '.($a->operador ?: 'Sin operador').' / '.($a->reporteProcesoExtrude?->maquina ?: 'Sin m?quina'))->map(function ($group) { $a = $group->first(); $p = $a->reporteProcesoExtrude?->etiquetaProduccion?->producto2; return ['producto' => $p?->nombre ?: 'Sin producto', 'clave' => $p?->clave ?: 'Sin clave', 'operador' => $a->operador ?: 'Sin operador', 'maquina' => $a->reporteProcesoExtrude?->maquina ?: 'Sin m?quina', 'acciones' => $group->count(), 'kilos' => round($group->sum(fn ($a) => is_numeric($a->kilos) ? (float) $a->kilos : 0), 2)]; })->sortByDesc('acciones')->take(20)->values(),
            'por_dia' => $rows->groupBy(function ($a) { $d = trim((string) $a->fecha_inicio); foreach (['!d/m/Y', '!Y-m-d'] as $f) { try { $v = Carbon::createFromFormat($f, $d); if ($v) return $v->format('Y-m-d'); } catch (\Throwable $e) {} } return ''; })->map(fn ($group, $day) => ['fecha' => $day, 'acciones' => $group->count(), 'kilos' => round($group->sum(fn ($a) => is_numeric($a->kilos) ? (float) $a->kilos : 0), 2), 'paros' => $group->filter(fn ($a) => mb_strtolower(trim((string) $a->accion)) === 'paro')->count()])->sortByDesc('fecha')->take(14)->values(),
        ]);
    }
}
