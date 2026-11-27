<?php


namespace App\Exports\Sheets;

use App\Exports\ReportData;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class TransactionsSheet extends ReportSheet
{
    public function title(): string
    {
        return 'Sales Summary';
    }

    public function build(Worksheet $sheet, ReportData $data): void
    {
        $this->baseSetup($sheet);
        $this->widths($sheet, ['A' => 24, 'B' => 28, 'C' => 18, 'D' => 18, 'E' => 14, 'F' => 20]);

        $this->writeRow($sheet, 1, ['Transaction ID', 'Customer', 'Payment Type', 'Amount', 'Status', 'Datetime']);
        $this->headerRow($sheet, 'A1:F1');
        $sheet->getRowDimension(1)->setRowHeight(26);

        $row = 2;
        foreach ($data->transactions as $t) {
            $this->writeRow($sheet, $row, [
                $t['reference'], $t['customer'], $t['payment'], $t['amount'], $t['status'], $t['datetime'],
            ]);
            $sheet->getStyle("E{$row}")->getFont()->setBold(true)->getColor()->setRGB($this->statusColor($t['status']));
            $row++;
        }

        $last = $row - 1;
        $hasRows = $last >= 2;

        if ($hasRows) {
            $this->bodyRows($sheet, 2, $last, 'A', 'F');
            $sheet->getStyle("A2:A{$last}")->getFont()->setBold(true);
            $sheet->getStyle("D2:D{$last}")->getNumberFormat()->setFormatCode(self::PESO);
            $sheet->getStyle("D2:D{$last}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_RIGHT);
            $this->center($sheet, "C2:C{$last}");
            $this->center($sheet, "E2:E{$last}");
            $this->center($sheet, "F2:F{$last}");
            $sheet->setAutoFilter("A1:F{$last}");
        }

        // Total row (all rows, refunded included, like the sample)
        $total = $row;
        $this->writeRow($sheet, $total, ['TOTAL (ALL ROWS)', count($data->transactions).' Transactions']);
        $sheet->setCellValue("D{$total}", $hasRows ? "=SUM(D2:D{$last})" : 0);
        $this->totalRow($sheet, "A{$total}:F{$total}");
        $sheet->getStyle("D{$total}")->getNumberFormat()->setFormatCode(self::PESO);
        $sheet->getRowDimension($total)->setRowHeight(26);

        $sheet->freezePane('A2');
    }
}
