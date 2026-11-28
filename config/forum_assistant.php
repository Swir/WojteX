<?php

return [
    'model' => env('WOJTEX_AI_MODEL', ''),
    'port' => (int) env('WOJTEX_AI_PORT', 11434),
    'timeout' => (int) env('WOJTEX_AI_TIMEOUT', 25),
];
