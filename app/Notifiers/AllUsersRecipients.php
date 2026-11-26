<?php
// app/Notifiers/AllUsersRecipients.php
namespace App\Notifiers;

use App\Contracts\StockAlertRecipientsInterface;
use App\Models\User;
use Illuminate\Support\Collection;

class AllUsersRecipients implements StockAlertRecipientsInterface
{
    public function get(): Collection
    {
        return User::all();
    }
}
