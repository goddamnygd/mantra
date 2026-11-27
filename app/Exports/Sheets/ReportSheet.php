<?php


namespace App\Exports\Sheets;

use App\Exports\ReportData;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;
use PhpOffice\PhpSpreadsheet\Cell\DataType;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Worksheet\PageSetup;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

abstract class ReportSheet
{
    protected const NAVY = '1E2A3A';
    protected const ROW_A = 'EAF1FB';
    protected const ROW_B = 'F4F7FB';
    protected const GREEN = '1E7B34';
    protected const RED = 'A61B1B';
    protected const ORANGE = 'B45309';
    protected const PESO = '"₱"#,##0.00';

    abstract public function title(): string;

    abstract public function build(Worksheet $sheet, ReportData $data): void;

    protected function baseSetup(Worksheet $sheet): void
    {
        $sheet->setShowGridlines(false);
        $sheet->getDefaultRowDimension()->setRowHeight(22);
        $sheet->getPageSetup()->setOrientation(PageSetup::ORIENTATION_LANDSCAPE);
    }

    /** Writes a row left to right starting at column A. Strings are stored as text (no formula injection). */
    protected function writeRow(Worksheet $sheet, int $row, array $values): void
    {
        foreach (array_values($values) as $i => $value) {
            if ($value === null || $value === '') {
                continue; // leave empty and merged cells untouched
            }

            $cell = Coordinate::stringFromColumnIndex($i + 1).$row;

            is_string($value)
                ? $sheet->setCellValueExplicit($cell, $value, DataType::TYPE_STRING)
                : $sheet->setCellValue($cell, $value);
        }
    }

    protected function headerRow(Worksheet $sheet, string $range): void
    {
        $sheet->getStyle($range)->applyFromArray([
            'font' => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => self::NAVY]],
            'alignment' => [
                'horizontal' => Alignment::HORIZONTAL_CENTER,
                'vertical' => Alignment::VERTICAL_CENTER,
            ],
        ]);
    }

    /** Zebra striping + soft row borders + vertical centering. */
    protected function bodyRows(Worksheet $sheet, int $first, int $last, string $fromCol, string $toCol): void
    {
        for ($r = $first; $r <= $last; $r++) {
            $sheet->getStyle("{$fromCol}{$r}:{$toCol}{$r}")->applyFromArray([
                'fill' => [
                    'fillType' => Fill::FILL_SOLID,
                    'startColor' => ['rgb' => ($r - $first) % 2 === 0 ? self::ROW_A : self::ROW_B],
                ],
                'alignment' => ['vertical' => Alignment::VERTICAL_CENTER],
                'borders' => [
                    'bottom' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['rgb' => 'D5DCE6']],
                ],
            ]);
        }
    }

    protected function totalRow(Worksheet $sheet, string $range): void
    {
        $sheet->getStyle($range)->applyFromArray([
            'font' => ['bold' => true],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => self::ROW_A]],
            'alignment' => ['vertical' => Alignment::VERTICAL_CENTER],
            'borders' => [
                'bottom' => ['borderStyle' => Border::BORDER_MEDIUM, 'color' => ['rgb' => self::NAVY]],
            ],
        ]);
    }

    protected function statusColor(string $status): string
    {
        return match ($status) {
            'Completed', 'In Stock' => self::GREEN,
            'Low Stock' => self::ORANGE,
            default => self::RED, // Refunded, Out of Stock
        };
    }

    protected function center(Worksheet $sheet, string $range): void
    {
        $sheet->getStyle($range)->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
    }

    protected function widths(Worksheet $sheet, array $widths): void
    {
        foreach ($widths as $col => $width) {
            $sheet->getColumnDimension($col)->setWidth($width);
        }
    }
}
