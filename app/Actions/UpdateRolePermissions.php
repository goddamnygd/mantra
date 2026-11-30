<?php


namespace App\Actions;

use App\Models\Role;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class UpdateRolePermissions
{
    /** @param array<string> $permissions */
    public function handle(Role $role, array $permissions, User $actor): Role
    {
        $keys = array_values(array_unique($permissions));

        DB::transaction(function () use ($role, $keys, $actor) {
            $role->rolePermissions()->whereNotIn('permission', $keys)->delete();

            $existing = $role->rolePermissions()->pluck('permission')->all();
            $missing  = array_diff($keys, $existing);

            $role->rolePermissions()->createMany(
                array_map(fn (string $p) => ['permission' => $p], $missing)
            );

            $role->update([
                'date_updated' => now(),
                'updated_by'   => $actor->id,
            ]);
        });

        return $role->refresh();
    }
}
