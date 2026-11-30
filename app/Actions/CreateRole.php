<?php


namespace App\Actions;

use App\Models\Role;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class CreateRole
{
    /** @param array{name:string,permissions?:array<string>} $data */
    public function handle(array $data, User $actor): Role
    {
        return DB::transaction(function () use ($data, $actor) {
            $role = Role::create([
                'name'         => $data['name'],
                'admin'        => false,
                'employee'     => true,
                'date_added'   => now(),
                'date_updated' => now(),
                'added_by'     => $actor->id,
                'updated_by'   => $actor->id,
            ]);

            $role->rolePermissions()->createMany(
                array_map(
                    fn (string $p) => ['permission' => $p],
                    array_values(array_unique($data['permissions'] ?? []))
                )
            );

            return $role;
        });
    }
}
