<?php

namespace App\Http\Resources;

use App\Models\AuditLog;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AuditLogResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $user = $this->user;
        $name = $user?->name ?: trim(($user?->first_name ?? '').' '.($user?->last_name ?? ''));

        return [
            'id' => $this->id,
            'action' => $this->action,
            'datetime' => $this->created_at?->format('d-m-Y H:i'),
            'user' => [
                'name' => $name !== '' ? $name : 'Deleted user',
                'initials' => $this->initials($name),
                'avatar' => $user?->avatar,
            ],
        ];
    }

    private function initials(string $name): string
    {
        $parts = preg_split('/\s+/', trim($name), -1, PREG_SPLIT_NO_EMPTY) ?: [];

        if ($parts === []) {
            return '?';
        }

        $first = mb_substr($parts[0], 0, 1);
        $last = count($parts) > 1 ? mb_substr(end($parts), 0, 1) : '';

        return mb_strtoupper($first.$last);
    }
}
