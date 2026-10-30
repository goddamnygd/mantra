<?php

namespace App\Notifications;

use App\Models\Inventory;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class alertStock extends Notification
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    public function __construct(Public Inventory $inventory, public string $type)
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
        return ['database', 'mail'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        $isOutofStock = $this->type === 'out_of_stock';

        return (new MailMessage)
            ->subject($isOutofStock ? 'Out of Stock alert' : 'low of stock alert')
            ->line($this->toArray($notifiable)['message'])
            ->action('View Inventory', route('',$this->inventory->id));
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        $isOutStock = $this->type === 'out_of_stock';
        return [
            //
            'type' => $this->type,
            'name' => $this->inventory->name,
            'sku' => $this->inventory->sku,
            'quantity' => $this->inventory->quantity,
            'message' => $isOutStock ? "{$this->inventory->name} ({$this->inventory->sku}) is out of stock."
                : "{$this->inventory->name} ({$this->inventory->sku}) is low on stock: {$this->inventory->quantity} left.",
    }
}
