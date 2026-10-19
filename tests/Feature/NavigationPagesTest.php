<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

function navigationPages(): array
{
    return [
        ['/pos', 'pos/index'],
        ['/inventory', 'inventory/index'],
        ['/logs', 'logs/index'],
        ['/sales', 'sales/index'],
        ['/help', 'help/index'],
        ['/settings/account-info', 'settings/account-info'],
        ['/settings/business-role', 'settings/business-role'],
        ['/settings/design-page', 'settings/design-page'],
        ['/settings/notifications', 'settings/notifications'],
        ['/settings/about-us', 'settings/about-us'],
    ];
}

it('requires authentication for the new navigation pages', function (string $url, string $component) {
    $this->get($url)->assertRedirect(route('login'));
})->with(navigationPages());

it('renders each navigation page for an authenticated user', function (string $url, string $component) {
    $this->actingAs(User::factory()->create())
        ->get($url)
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component($component));
})->with(navigationPages());

it('redirects authenticated settings visitors to account info', function () {
    $this->get('/settings')->assertRedirect(route('login'));
    $this->actingAs(User::factory()->create())
        ->get('/settings')
        ->assertRedirect('/settings/account-info');
});
