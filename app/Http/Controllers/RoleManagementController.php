<?php

namespace App\Http\Controllers;

use App\Models\Role;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class RoleManagementController extends Controller
{
    //
    public function index(){
        return Inertia::render('roles/index',[
            'roles' => Role::all()
        ]);
    }

    public function permissions(){

    }


}
