<?php

namespace App\Http\Controllers;


use App\Models\Role;
use App\Http\Requests\roleRequest;
use App\Http\Requests\UpdateroleRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;
use function BaconQrCode\Encoder\get;

class roleController extends Controller
{
    //display all the business roles part of the user here
    public function index(): Response
    {
        $roles = Role::query()->select([
            'id',
            'name',
            'admin',
            'employee',
            'date_added',
            'date_updated',
            'added_by',
            'updated_by'
        ])->get();

        return Inertia::render('settings/business-role',
            ['roles' => $roles]);

    }
    //create roles if the user its new
    public function create(roleRequest $request): RedirectResponse
    {
        Role::create([
            ...$request->validate(),
            'date_added' => \Symfony\Component\Clock\now(),
            'added_by' => $request->user()->id,
        ]);

        return redirect()
            ->route('settings.businessRole')
            ->with('Role has been Created Successfully.');
    }
    //update roles if the user has been moved the higher positions or change positions
    public function update(UpdateroleRequest $request, Role $role): RedirectResponse
    {
        $role->update([
            ...$request->validate(),
            'date_updated' => \Symfony\Component\Clock\now(),
            'updated_by' => $request->user()->id,
        ]);

        return redirect()->route('settings.businessRoles')->with('Role Updated Successfully.');
    }
    //deleted roles if user has been resigned on job or not working on the store or fired
    public function destroy(Role $role): RedirectResponse
    {
        $role->delete();

        return redirect()->route('settings.businessRole')->with('The Role has been Deleted Successfully');
    }
}
