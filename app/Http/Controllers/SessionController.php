<?php

namespace App\Http\Controllers;
use Illuminate\Http\Request;

class SessionController extends Controller
{
    /**
     * Handle the incoming request.
     */
    public function __invoke(Request $request)
    {
        //
        return response()->json([
            'authenticated' => $request->user() !== null,
        ]);
    }
}
