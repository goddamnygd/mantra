<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Http\Requests\AuditLogIndexRequest;
use App\Http\Resources\AuditLogResource;
use App\Service\AuditLogService;
use Inertia\Inertia;
use Inertia\Response;

class auditLogController extends Controller
{
    //
    public function index(AuditLogIndexRequest $request, AuditLogService $service): Response
    {
        return Inertia::render('logs/index', [
            'logs' => AuditLogResource::collection($service->paginate($request->criteria())),
            'filters' => ['search' => $request->searchTerm()],
        ]);
    }
}
