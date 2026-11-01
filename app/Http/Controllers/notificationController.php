<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class notificationController extends Controller
{
    //
    public function markAsRead(Request $request, string $id): RedirectResponse
    {
        $request->user()->notifications()->findorFail($id)->markAsRead();
        return back();
    }

    public function markAsAllRead(Request $request): RedirectResponse
    {
        $request->user()->unreadnotifications->markAsRead();
        return back();
    }
}
