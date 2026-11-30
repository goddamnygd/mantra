<?php

namespace App\Enums;

enum Permission: string
{
    //
    case ManageUserRoles   = 'manage_user_roles';
    case UsePos            = 'use_pos';
    case EditInventory     = 'edit_inventory';
    case ViewLogs          = 'view_logs';
    case ViewTransactions  = 'view_transactions';
    case EditNotifications = 'edit_notifications';
    case Supplier          = 'supplier';
    case DeleteAccount     = 'delete_account';

    public function label(): string
    {
        return match ($this) {
        self::ManageUserRoles   => 'Manage User Roles',
            self::UsePos            => 'Use POS',
            self::EditInventory     => 'Edit Inventory',
            self::ViewLogs          => 'View Logs',
            self::ViewTransactions  => 'View Transactions',
            self::EditNotifications => 'Edit Notifications',
            self::Supplier          => 'Supplier',
            self::DeleteAccount     => 'Delete Account',
        };
    }

    public function description(): string
    {
        return match ($this) {
            self::ManageUserRoles   => 'Manage and edit user roles details',
            self::UsePos            => 'Access to POS transactions and actions',
            self::EditInventory     => 'Manage inventory and edit inventory',
            self::ViewLogs          => 'View user action history logs',
            self::ViewTransactions  => 'View sales transaction history',
            self::EditNotifications => 'Manage and edit important alerts',
            self::Supplier          => 'Access to supplier contact',
            self::DeleteAccount     => 'Delete account when of not use',
        };
    }

    /** @return list<string> */
        public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    /** @return list<array{key:string,label:string,description:string}> */
    public static function options(): array
    {
        return array_map(fn (self $p) => [
            'key'         => $p->value,
            'label'       => $p->label(),
            'description' => $p->description(),
        ], self::cases());
    }
}
