<?php


namespace App\Actions;

use App\Models\Role;
use App\Models\User;
use Illuminate\Validation\ValidationException;

class AssignRoleToUser
{
    public function handle(User $target, Role $role, User $actor): User
    {
        if ($target->is($actor) && $actor->isAdmin() && ! $role->admin) {
            throw ValidationException::withMessages([
                'role' => 'You cannot remove your own owner access.',
            ]);
        }

        $target->update([
            'role_id'      => $role->id,
            'date_updated' => now(),
            'updated_by'   => $actor->id,
        ]);

        return $target->refresh();
    }
}
