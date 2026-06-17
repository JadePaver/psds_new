<?php

namespace Database\Seeders;

use App\Models\Office;
use Illuminate\Database\Seeder;

class OfficeSeeder extends Seeder
{
    public function run(): void
    {
        $offices = [
            ['name' => 'Office of the Director General',  'code' => 'ODG'],
            ['name' => 'Finance and Administrative Division', 'code' => 'FAD'],
            ['name' => 'Information Technology Division', 'code' => 'ITD'],
            ['name' => 'Human Resources Division',        'code' => 'HRD'],
            ['name' => 'Planning and Development Office', 'code' => 'PDO'],
        ];

        foreach ($offices as $office) {
            Office::firstOrCreate(['code' => $office['code']], $office);
        }
    }
}
