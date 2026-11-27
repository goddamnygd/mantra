<?php

return [
    //phase 2 will be added the notification on the emails for now on
    'notification_channels' => array_filter(
        explode(',', env('INVENTORY_NOTIFY_CHANNELS', 'database'))
    )
];
