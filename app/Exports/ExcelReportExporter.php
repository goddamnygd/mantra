<?php


namespace App\Exports;

use App\Exports\Sheets\ReportSheet;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ExcelReportExporter
{
    public function download(ReportData $data): StreamedResponse
    {
        $spreadsheet = $this->build($data);
        $filename = sprintf(
            'stockflow-report-%s-to-%s.xlsx',
            $data->filter->from->format('Ymd'),
            $data->filter->to->format('Ymd'),
        );

        return response()->streamDownload(function () use ($spreadsheet) {
            $writer = new Xlsx($spreadsheet);
            $writer->setIncludeCharts(true); // required for the chart
            $writer->save('php://output');
            $spreadsheet->disconnectWorksheets();
        }, $filename, [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ]);
    }

    private function build(ReportData $data): Spreadsheet
    {
        $spreadsheet = new Spreadsheet();
        $spreadsheet->getDefaultStyle()->getFont()->setName('Calibri')->setSize(11);

        foreach (config('reports.sheets') as $index => $class) {
            /** @var ReportSheet $sheet */
            $sheet = app($class);

            $worksheet = $index === 0 ? $spreadsheet->getActiveSheet() : $spreadsheet->createSheet();
            $worksheet->setTitle($sheet->title());
            $sheet->build($worksheet, $data);
        }

        $spreadsheet->setActiveSheetIndex(0);

        return $spreadsheet;
    }
}
