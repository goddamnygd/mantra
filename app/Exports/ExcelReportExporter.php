<?php


namespace App\Exports;

use App\Exports\Sheets\ReportSheet;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ExcelReportExporter
{
    public function download(ReportData $data): BinaryFileResponse
    {
        $spreadsheet = $this->build($data);

        $filename = sprintf(
            'stockflow-report-%s-to-%s.xlsx',
            $data->filter->from->format('Ymd'),
            $data->filter->to->format('Ymd'),
        );

        // Build the file fully on disk first. If anything fails, Laravel shows
        // a normal error instead of sending a half-written file.
        $path = tempnam(sys_get_temp_dir(), 'report_');

        $writer = new Xlsx($spreadsheet);
        $writer->setIncludeCharts(true); // required for the chart
        $writer->save($path);
        $spreadsheet->disconnectWorksheets();

        return response()
            ->download($path, $filename, [
                'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            ])
            ->deleteFileAfterSend(true);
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
