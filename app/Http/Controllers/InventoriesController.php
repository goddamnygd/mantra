<?php

namespace App\Http\Controllers;
use App\Models\Category;
use App\Models\Product;
use App\Models\Supplier;
use App\Models\Inventory;
use App\Http\Requests\InventoriesRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\View\View;
use Inertia\Inertia;
use Inertia\Response;

class InventoriesController extends Controller
{
    //creating the controller here for the inventories with queries
    //displaying all the tables for the inventories
    public function index(): Response
    {

    }

    public function reorderList(){

    }

    public function store()
    {

    }

    

}
