<?php

namespace App\Http\Controllers;

use App\Http\Requests\ReportFilterRequest;
use App\Models\Customer;
use App\Models\User;
use App\Exports\ExcelReportExporter;
use App\Exports\ReportDataBuilder;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ReportsController extends Controller
{
    public function __construct(
        private ReportDataBuilder $builder,
        private ExcelReportExporter $exporter,
    ) {}

    public function index(ReportFilterRequest $request): Response
    {
        $filter = $request->toFilter();

        return Inertia::render('reports/index', [ // adjust to your page path
            'filters' => [
                'type' => $filter->type,
                'id' => $filter->id,
                'date_from' => $filter->from->toDateString(),
                'date_to' => $filter->to->toDateString(),
            ],
            'users' => User::query()->select('id', 'name')->orderBy('name')->get(),
            'customers' => Customer::query()->select('id', 'name')->orderBy('name')->get(),
            'report' => $this->builder->build($filter)->toPreview(),
        ]);
    }

    public function export(ReportFilterRequest $request): BinaryFileResponse
    {
        return $this->exporter->download(
            $this->builder->build($request->toFilter())
        );
    }
}
