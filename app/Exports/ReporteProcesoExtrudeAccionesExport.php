<?php

namespace App\Exports;

use App\Models\ReporteProcesoExtrudeAccion;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithEvents;
use Maatwebsite\Excel\Events\AfterSheet;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Style\Border;

class ReporteProcesoExtrudeAccionesExport implements FromCollection, WithHeadings, WithMapping, WithEvents
{
    public function collection()
    {
        return ReporteProcesoExtrudeAccion::with([
            'reporteProcesoExtrude:id,orden,lote,maquina,producto_etiqueta_id,status',

            'reporteProcesoExtrude.etiquetaProduccion.producto2:id,nombre,clave'
        ])
        ->orderBy('id', 'asc')
        ->get([
           'id',
                'reporte_proceso_id',
                'accion',
                'fecha_inicio',
                'hora_inicio',
                'fecha_final',
                'hora_final',
                'operador',
                'paro',
                'no_formula',
                'status'
        ]);
    }

    public function headings(): array
    {
        return [
            'ID',
            'Orden',
            'Lote',
            'Máquina',
            'Clave Producto',
            'Nombre Producto',
            'Acción',
            'Operador',
            'Paro',
            'No. Fórmula',
            'Fecha Inicio',
            'Hora Inicio',
            'Fecha Final',
            'Hora Final',
            'Estatus',
        ];
    }

    public function map($accion): array
    {
        $reporte = $accion->reporteProcesoExtrude;
        $producto = $reporte?->etiquetaProduccion?->producto2;

        return [
            $accion->id,
            $reporte->orden ?? '',
            $reporte->lote ?? '',
            $reporte->maquina ?? '',
            $producto->clave ?? '',
            $producto->nombre ?? '',
            $accion->accion ?? '',
            $accion->operador ?? '',
            $accion->paro ?? '',
            $accion->no_formula ?? '',
            $accion->fecha_inicio ?? '',
            $accion->hora_inicio ?? '',
            $accion->fecha_final ?? '',
            $accion->hora_final ?? '',
            $accion->status ?? '',
        ];
    }
    public function registerEvents(): array
    {
        return [
            AfterSheet::class => function (AfterSheet $event) {
                $sheet = $event->sheet->getDelegate();
                $lastRow = $sheet->getHighestRow();
                $sheet->setTitle('Historial extrusión');
                $sheet->freezePane('D2');
                $sheet->setAutoFilter('A1:O'.$lastRow);
                $sheet->getStyle('A1:O1')->applyFromArray([
                    'font' => ['bold' => true, 'color' => ['rgb' => 'FFFFFF'], 'size' => 10],
                    'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => '173F5D']],
                    'alignment' => ['vertical' => Alignment::VERTICAL_CENTER],
                ]);
                $sheet->getRowDimension(1)->setRowHeight(34);
                $sheet->getStyle('A1:O1')->getBorders()->getBottom()->setBorderStyle(Border::BORDER_MEDIUM)->getColor()->setRGB('2B94A4');
                $sheet->getStyle('A1:O'.$lastRow)->getAlignment()->setIndent(1);
                $sheet->getStyle('K2:N'.$lastRow)->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
                $sheet->getStyle('A1:O'.$lastRow)->getAlignment()->setVertical(Alignment::VERTICAL_CENTER);
                $sheet->getStyle('A1:O'.$lastRow)->getFont()->setName('Calibri')->setSize(10);
                for ($row = 2; $row <= $lastRow; $row++) {
                    if ($row % 2 === 0) {
                        $sheet->getStyle('A'.$row.':O'.$row)->getFill()->setFillType(Fill::FILL_SOLID)->getStartColor()->setRGB('F2F7FA');
                    }
                    $sheet->getRowDimension($row)->setRowHeight(22);
                    $status = mb_strtolower(trim((string) $sheet->getCell('O'.$row)->getValue()));
                    if ($status === 'activo') {
                        $sheet->getStyle('O'.$row)->getFill()->setFillType(Fill::FILL_SOLID)->getStartColor()->setRGB('DCF3E6');
                        $sheet->getStyle('O'.$row)->getFont()->setBold(true)->getColor()->setRGB('17653F');
                    } elseif ($status === 'paro') {
                        $sheet->getStyle('O'.$row)->getFill()->setFillType(Fill::FILL_SOLID)->getStartColor()->setRGB('FDE7E7');
                        $sheet->getStyle('O'.$row)->getFont()->setBold(true)->getColor()->setRGB('A51E2A');
                    }
                    if (mb_strtolower(trim((string) $sheet->getCell('G'.$row)->getValue())) === 'paro') {
                        $sheet->getStyle('G'.$row)->getFont()->setBold(true)->getColor()->setRGB('B42332');
                    }
                }
                foreach (['A' => 10, 'B' => 16, 'C' => 16, 'D' => 17, 'E' => 20, 'F' => 36, 'G' => 24, 'H' => 22, 'I' => 38, 'J' => 15, 'K' => 16, 'L' => 14, 'M' => 16, 'N' => 14, 'O' => 16] as $column => $width) {
                    $sheet->getColumnDimension($column)->setWidth($width);
                }
            },
        ];
    }

}
