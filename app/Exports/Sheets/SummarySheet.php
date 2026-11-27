<?php


namespace App\Exports\Sheets;

use App\Exports\ReportData;
use PhpOffice\PhpSpreadsheet\Cell\DataType;
use PhpOffice\PhpSpreadsheet\Chart\Chart;
use PhpOffice\PhpSpreadsheet\Chart\DataSeries;
use PhpOffice\PhpSpreadsheet\Chart\DataSeriesValues;
use PhpOffice\PhpSpreadsheet\Chart\PlotArea;
use PhpOffice\PhpSpreadsheet\Chart\Title;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class SummarySheet extends ReportSheet
{
    public function title(): string
    {
        return 'Executive Summary';
    }

    public function build(Worksheet $sheet, ReportData $data): void
    {
        $this->baseSetup($sheet);
        $this->widths($sheet, [
            'A' => 22, 'B' => 24, 'C' => 24, 'D' => 20, 'E' => 20, 'F' => 3,
            'G' => 24, 'H' => 24, 'I' => 24, 'J' => 24,
        ]);

        $this->title_bar($sheet);
        $this->configBlock($sheet, $data);

        // KPI cards
        $this->section($sheet, 'A10', 'SALES SUMMARY KPIs (FILTERED PERIOD)');
        $this->section($sheet, 'G10', 'INVENTORY SUMMARY KPIs (LIVE STORE SNAPSHOT)');

        $s = $data->salesKpis;
        $this->kpiCards($sheet, ['A', 'B', 'C', 'D'], [
            ['SALES TOTAL (NET)', $s['net_total'], self::PESO],
            ['TRANSACTION COUNT', $s['transaction_count'], '#,##0'],
            ['TOTAL REFUNDS', $s['total_refunds'], self::PESO],
            ['REFUNDED ORDERS', $s['refunded_orders'], '#,##0'],
        ]);

        $inv = $data->inventoryKpis;
        $this->kpiCards($sheet, ['G', 'H', 'I', 'J'], [
            ['TOTAL INVENTORY VALUE', $inv['total_value'], self::PESO],
            ['TOTAL SUPPLIES (UNITS)', $inv['total_units'], '#,##0'],
            ['LOW STOCK TOTAL', $inv['low_stock'], '#,##0'],
            ['OUT OF STOCK ITEMS', $inv['out_of_stock'], '#,##0'],
        ]);

        $this->trendingTable($sheet, $data);
    }

    private function title_bar(Worksheet $sheet): void
    {
        $sheet->mergeCells('A1:J1');
        $sheet->setCellValueExplicit('A1', 'POS INVENTORY MANAGEMENT SYSTEM — EXECUTIVE SUMMARY REPORT', DataType::TYPE_STRING);
        $sheet->getStyle('A1:J1')->applyFromArray([
            'font' => ['bold' => true, 'size' => 16, 'color' => ['rgb' => 'FFFFFF']],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => self::NAVY]],
            'alignment' => ['vertical' => Alignment::VERTICAL_CENTER, 'indent' => 1],
        ]);
        $sheet->getRowDimension(1)->setRowHeight(34);

        $sheet->mergeCells('A2:J2');
        $sheet->setCellValueExplicit('A2', 'Consolidated Sales, Inventory Snapshot & Top 10 Trending Items Export', DataType::TYPE_STRING);
        $sheet->getStyle('A2:J2')->applyFromArray([
            'font' => ['italic' => true, 'size' => 10, 'color' => ['rgb' => 'FFFFFF']],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => '34465C']],
            'alignment' => ['vertical' => Alignment::VERTICAL_CENTER, 'indent' => 1],
        ]);
    }

    private function section(Worksheet $sheet, string $cell, string $text): void
    {
        $sheet->setCellValueExplicit($cell, $text, DataType::TYPE_STRING);
        $sheet->getStyle($cell)->getFont()->setBold(true)->setSize(11)->getColor()->setRGB(self::NAVY);
    }

    private function configBlock(Worksheet $sheet, ReportData $data): void
    {
        $this->section($sheet, 'A4', 'REPORT CONFIGURATION & ACTIVE FILTERS');
        $this->section($sheet, 'G4', 'FILTER BEHAVIOR & DATA SCOPE NOTES');

        $config = [
            'Report Scope:' => $data->scope,
            'Date / Time Range:' => $data->filter->from->format('Y-m-d H:i').'  to  '.$data->filter->to->format('Y-m-d H:i'),
            'Customer Filter:' => $data->customerFilter,
            'Generated At:' => $data->generatedAt->format('Y-m-d h:i A'),
        ];

        $row = 5;
        foreach ($config as $label => $value) {
            $sheet->setCellValueExplicit("A{$row}", $label, DataType::TYPE_STRING);
            $sheet->mergeCells("B{$row}:E{$row}");
            $sheet->setCellValueExplicit("B{$row}", $value, DataType::TYPE_STRING);
            $sheet->getStyle("A{$row}")->getFont()->setBold(true);
            $sheet->getRowDimension($row)->setRowHeight(26);
            $row++;
        }
        $sheet->getStyle('A5:E8')->applyFromArray([
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => self::ROW_B]],
            'alignment' => ['vertical' => Alignment::VERTICAL_CENTER, 'indent' => 1],
            'borders' => ['bottom' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['rgb' => 'D5DCE6']]],
        ]);

        $sheet->mergeCells('G5:J8');
        $sheet->setCellValueExplicit(
            'G5',
            "• Time, User & Customer filters apply dynamically to Sales Summary and Trending Items (Top 10).\n"
            ."• Inventory Summary reflects a live store-wide stock snapshot at the time of export and is unaffected by Customer filters.\n"
            .'• KPI cards below are computed from the Sales Summary and Inventory Summary data at export time.',
            DataType::TYPE_STRING
        );
        $sheet->getStyle('G5:J8')->applyFromArray([
            'font' => ['italic' => true, 'size' => 9, 'color' => ['rgb' => '1F3A93']],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => 'FFFF99']],
            'alignment' => ['wrapText' => true, 'vertical' => Alignment::VERTICAL_TOP],
        ]);
    }

    /** @param array<int, array{0: string, 1: int|float, 2: string}> $cards */
    private function kpiCards(Worksheet $sheet, array $columns, array $cards): void
    {
        $sheet->getRowDimension(11)->setRowHeight(22);
        $sheet->getRowDimension(12)->setRowHeight(34);

        foreach ($cards as $i => [$label, $value, $format]) {
            $col = $columns[$i];

            $sheet->setCellValueExplicit("{$col}11", $label, DataType::TYPE_STRING);
            $sheet->getStyle("{$col}11")->getFont()->setBold(true)->setSize(9)->getColor()->setRGB('4A5568');

            $sheet->setCellValue("{$col}12", $value);
            $sheet->getStyle("{$col}12")->getFont()->setBold(true)->setSize(16)->getColor()->setRGB(self::NAVY);
            $sheet->getStyle("{$col}12")->getNumberFormat()->setFormatCode($format);

            $sheet->getStyle("{$col}11:{$col}12")->applyFromArray([
                'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => 'F3F6FA']],
                'alignment' => [
                    'horizontal' => Alignment::HORIZONTAL_LEFT,
                    'vertical' => Alignment::VERTICAL_CENTER,
                    'indent' => 1,
                ],
                'borders' => ['left' => ['borderStyle' => Border::BORDER_MEDIUM, 'color' => ['rgb' => self::NAVY]]],
            ]);
        }
    }

    private function trendingTable(Worksheet $sheet, ReportData $data): void
    {
        $this->section($sheet, 'A14', 'TRENDING ITEMS SUMMARY (TOP 10)');

        $sheet->mergeCells('B15:C15');
        $this->writeRow($sheet, 15, ['Rank', 'Item Name (SKU)', '', 'Units Sold', 'Sales Total']);
        $this->headerRow($sheet, 'A15:E15');
        $sheet->getRowDimension(15)->setRowHeight(26);

        if ($data->trending === []) {
            $sheet->mergeCells('A16:E16');
            $sheet->setCellValueExplicit('A16', 'No sales found for the selected filters.', DataType::TYPE_STRING);
            $sheet->getStyle('A16')->getFont()->setItalic(true);
            $this->center($sheet, 'A16');

            return;
        }

        $row = 16;
        foreach ($data->trending as $item) {
            $sheet->mergeCells("B{$row}:C{$row}");
            $this->writeRow($sheet, $row, [$item['rank'], $item['label'], '', $item['units'], $item['total']]);
            $row++;
        }
        $last = $row - 1;

        $this->bodyRows($sheet, 16, $last, 'A', 'E');
        $this->center($sheet, "A16:A{$last}");
        $sheet->getStyle("A16:A{$last}")->getFont()->setBold(true);
        $sheet->getStyle("D16:D{$last}")->getNumberFormat()->setFormatCode('#,##0');
        $this->center($sheet, "D16:D{$last}");
        $sheet->getStyle("E16:E{$last}")->getNumberFormat()->setFormatCode(self::PESO);
        $sheet->getStyle("E16:E{$last}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_RIGHT);

        // Subtotal
        $sub = $row;
        $sheet->mergeCells("B{$sub}:C{$sub}");
        $this->writeRow($sheet, $sub, ['', 'Top '.count($data->trending).' Items Subtotal']);
        $sheet->setCellValue("D{$sub}", "=SUM(D16:D{$last})");
        $sheet->setCellValue("E{$sub}", "=SUM(E16:E{$last})");
        $this->totalRow($sheet, "A{$sub}:E{$sub}");
        $sheet->getStyle("D{$sub}")->getNumberFormat()->setFormatCode('#,##0');
        $this->center($sheet, "D{$sub}");
        $sheet->getStyle("E{$sub}")->getNumberFormat()->setFormatCode(self::PESO);

        $this->addChart($sheet, 16, $last);
    }

    private function addChart(Worksheet $sheet, int $first, int $last): void
    {
        $ref = "'".$sheet->getTitle()."'!";
        $count = $last - $first + 1;

        $categories = [new DataSeriesValues(
            DataSeriesValues::DATASERIES_TYPE_STRING,
            sprintf('%s$B$%d:$B$%d', $ref, $first, $last),
            null,
            $count
        )];

        $values = [new DataSeriesValues(
            DataSeriesValues::DATASERIES_TYPE_NUMBER,
            sprintf('%s$E$%d:$E$%d', $ref, $first, $last),
            null,
            $count
        )];
        $values[0]->setFillColor('1F7A6D');

        $series = new DataSeries(
            DataSeries::TYPE_BARCHART,
            DataSeries::GROUPING_CLUSTERED,
            [0],
            [new DataSeriesValues(DataSeriesValues::DATASERIES_TYPE_STRING, $ref.'$E$15', null, 1)],
            $categories,
            $values
        );
        $series->setPlotDirection(DataSeries::DIRECTION_BAR); // horizontal bars

        $chart = new Chart(
            'top_items',
            new Title("Top {$count} Trending Items by Sales (₱)"),
            null, // no legend (single series)
            new PlotArea(null, [$series])
        );
        $chart->setTopLeftPosition('G14');
        $chart->setBottomRightPosition('J28');

        $sheet->addChart($chart);
    }
}
