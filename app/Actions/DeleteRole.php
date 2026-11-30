<?php


namespace App\Actions;

use App\Models\Role;
use Illuminate\Validation\ValidationException;

class DeleteRole
{
    public function handle(Role $role): void
    {
        if ($role->admin) {
            throw ValidationException::withMessages([
                'role' => 'The owner/admin role cannot be deleted.',
            ]);
        }

        // Friendly message; the DB's restrictOnDelete() is the backstop.
        if ($role->users()->exists()) {
            throw ValidationException::withMessages([
                'role' => 'Reassign the users in this role before deleting it.',
            ]);
        }

        $role->delete(); // role_permissions rows cascade
    }
}
