<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateStockAlertSettingRequest;
use App\Models\AlertSetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class notificationController extends Controller
{
    //
    public function edit(Request $request): Response
    {
        // Visiting the page creates the row with defaults (alerts on), which opts the user in.
        $settings = AlertSetting::firstOrCreate(['user_id' => $request->user()->id]);

        return Inertia::render('settings/stock-alerts', [
            'settings' => $settings->only([
                'low_stock_enabled',
                'out_of_stock_enabled',
                'default_reorder_level',
            ]),
        ]);
    }

    public function update(UpdateStockAlertSettingRequest $request): RedirectResponse
    {
        AlertSetting::updateOrCreate(
            ['user_id' => $request->user()->id],
            $request->validated()
        );

        return back()->with('success', 'Stock alert settings saved.');
    }
}
