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
    public function __construct(Public Inventory $inventory, public string $status, public array $channels)
    {
        //
        $this->afterCommit();

    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return $this->channels;
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {


        return (new MailMessage)
            ->subject($this->title())->line($this->body())
            ->action('View inventory',
                url('/inventory?search='.urlencode($this->inventory->sku)));
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'inventory_id' => $this->inventory->id,
            'name' => $this->inventory->name,
            'sku' => $this->inventory->sku,
            'quantity' => $this->inventory->quantity,
            'reorder_level' => $this->inventory->reorder_level,
            'status' => $this->status,
            'title' => $this->title(),
            'message' => $this->body(),
        ];
    }

    private function title(): string
    {
        return $this->status === Inventory::STATUS_OUT
            ? "Out of stock: {$this->inventory->name}"
            : "Low stock: {$this->inventory->name}";
    }

    private function body(): string
    {
        return $this->status === Inventory::STATUS_OUT
            ? "{$this->inventory->name} ({$this->inventory->sku}) is out of stock."
            : "{$this->inventory->name} ({$this->inventory->sku})
            has {$this->inventory->quantity}
            left, at or below its reorder level of {$this->inventory->reorder_level}.";
    }
}
