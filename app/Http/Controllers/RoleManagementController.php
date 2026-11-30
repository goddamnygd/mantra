<?php

namespace App\Http\Controllers;

use App\Actions\AssignRoleToUser;
use App\Http\Requests\Settings\AssignRoleRequest;
use App\Actions\CreateRole;
use App\Actions\DeleteRole;
use App\Actions\UpdateRolePermissions;
use App\Enums\Permission;
use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\StoreRoleRequest;
use App\Http\Requests\Settings\UpdateRoleRequest;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RoleManagementController extends Controller
{
    //
    public function index(Request $request): Response
    {
        $total = count(Permission::cases());

        return Inertia::render('settings/business-role', [
            'members' => User::with('role:id,name')
                ->where('is_deleted', false)
                ->get(['id', 'name', 'first_name', 'last_name', 'role_id'])
                ->map(fn (User $u) => [
                    'id'      => $u->id,
                    'name'    => $u->name ?: trim("{$u->first_name} {$u->last_name}"),
                    'role_id' => $u->role_id,
                    'role'    => $u->role?->name,
                ]),

            'roles' => Role::with('rolePermissions')
                ->withCount('users')
                ->get()
                ->map(function (Role $r) use ($total) {
                    $keys = $r->rolePermissions->pluck('permission')->values();

                    return [
                        'id'                => $r->id,
                        'name'              => $r->name,
                        'permissions'       => $keys,
                        'users_count'       => $r->users_count,
                        'permissions_on'    => $keys->count(),
                        'permissions_total' => $total,
                        'last_modified'     => $r->date_updated?->toDateString(),
                        'is_protected'      => $r->admin,
                    ];
                }),

            'permissionOptions' => Permission::options(),
        ]);
    }

    public function store(StoreRoleRequest $request, CreateRole $action): RedirectResponse
    {
        $action->handle($request->validated(), $request->user());

        return back()->with('success', 'Role created.');
    }

    public function updatePermissions(
        UpdateRoleRequest $request,
        Role $role,
        UpdateRolePermissions $action,
    ): RedirectResponse {
        $action->handle($role, $request->validated('permissions'), $request->user());

        return back()->with('success', 'Permissions updated.');
    }

    public function destroy(Request $request, Role $role, DeleteRole $action): RedirectResponse
    {
        abort_unless($request->user()->isAdmin(), 403);

        $action->handle($role);

        return back()->with('success', 'Role deleted.');
    }

    public function assign(AssignRoleRequest $request, User $user, AssignRoleToUser $action): RedirectResponse
    {
        $action->handle($user, Role::findOrFail($request->validated('role_id')), $request->user());

        return back()->with('success', 'Role assigned.');
    }
}
