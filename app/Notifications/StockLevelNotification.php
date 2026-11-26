<?php

namespace App\Notifications;

use App\Models\Inventory;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class StockLevelNotification extends Notification
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    public function __construct(

        public Inventory $inventory,
        public string $status
    )
    {
        //

    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return config('inventory.notification_channels', ['database']);
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Stock alert: ' . $this->inventory->name)
            ->line($this->toArray($notifiable) ['message']);

    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            //
            'inventory_id' => $this->inventory->id,
            'name'         => $this->inventory->name,
            'sku'          => $this->inventory->sku,
            'quantity'     => $this->inventory->quantity,
            'status'       => $this->status,
            'message'      => $this->status === Inventory::STATUS_OUT
                ? "{$this->inventory->name} is out of stock."
                : "{$this->inventory->name} is running low ({$this->inventory->quantity} left).",
        ];
    }
}
