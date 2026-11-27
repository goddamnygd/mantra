<?php


namespace App\Exports\Sheets;

use App\Exports\ReportData;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class InventorySheet extends ReportSheet
{
    public function title(): string
    {
        return 'Inventory Summary';
    }

    public function build(Worksheet $sheet, ReportData $data): void
    {
        $this->baseSetup($sheet);
        $this->widths($sheet, ['A' => 14, 'B' => 38, 'C' => 22, 'D' => 14, 'E' => 18, 'F' => 16, 'G' => 16]);

        $this->writeRow($sheet, 1, ['SKU', 'Name', 'Category', 'Quantity', 'Unit Price', 'Status', 'Date Added']);
        $this->headerRow($sheet, 'A1:G1');
        $sheet->getRowDimension(1)->setRowHeight(26);

        $row = 2;
        foreach ($data->inventory as $i) {
            $this->writeRow($sheet, $row, [
                $i['sku'], $i['name'], $i['category'], $i['quantity'], $i['unit_price'], $i['status'], $i['date_added'],
            ]);
            $sheet->getStyle("F{$row}")->getFont()->setBold(true)->getColor()->setRGB($this->statusColor($i['status']));
            $row++;
        }

        $last = $row - 1;
        $hasRows = $last >= 2;

        if ($hasRows) {
            $this->bodyRows($sheet, 2, $last, 'A', 'G');
            $sheet->getStyle("A2:A{$last}")->getFont()->setBold(true);
            $sheet->getStyle("D2:D{$last}")->getNumberFormat()->setFormatCode('#,##0');
            $sheet->getStyle("E2:E{$last}")->getNumberFormat()->setFormatCode(self::PESO);
            $sheet->getStyle("E2:E{$last}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_RIGHT);
            $this->center($sheet, "D2:D{$last}");
            $this->center($sheet, "F2:G{$last}");
            $sheet->setAutoFilter("A1:G{$last}");
        }

        // Total row: units, and total inventory value (qty x unit price) under Unit Price
        $total = $row;
        $this->writeRow($sheet, $total, ['TOTAL', count($data->inventory).' SKUs']);
        $sheet->setCellValue("D{$total}", $hasRows ? "=SUM(D2:D{$last})" : 0);
        $sheet->setCellValue("E{$total}", $hasRows ? "=SUMPRODUCT(D2:D{$last},E2:E{$last})" : 0);
        $this->totalRow($sheet, "A{$total}:G{$total}");
        $sheet->getStyle("D{$total}")->getNumberFormat()->setFormatCode('#,##0');
        $sheet->getStyle("E{$total}")->getNumberFormat()->setFormatCode(self::PESO);
        $this->center($sheet, "D{$total}");
        $sheet->getRowDimension($total)->setRowHeight(26);

        $sheet->freezePane('A2');
    }
}
