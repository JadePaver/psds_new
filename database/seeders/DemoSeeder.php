<?php

namespace Database\Seeders;

use App\Enums\DeliveryStatus;
use App\Enums\RequestStatus;
use App\Enums\UserRole;
use App\Models\DeliverySchedule;
use App\Models\Item;
use App\Models\ItemRequest;
use App\Models\Office;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoSeeder extends Seeder
{
    public function run(): void
    {
        $operator = User::where('email', 'operator@example.com')->first();

        $offices = Office::all()->keyBy('code');

        // ── End Users (2 per office = 10 users) ──────────────────────────────
        $users = [
            ['name' => 'Maria Santos',    'email' => 'maria@example.com',    'code' => 'ODG'],
            ['name' => 'Jose Reyes',      'email' => 'jose@example.com',      'code' => 'ODG'],
            ['name' => 'Ana Villanueva',  'email' => 'ana@example.com',       'code' => 'FAD'],
            ['name' => 'Carlos Mendoza',  'email' => 'carlos@example.com',    'code' => 'FAD'],
            ['name' => 'Liza Cruz',       'email' => 'liza@example.com',      'code' => 'ITD'],
            ['name' => 'Mark Gonzales',   'email' => 'mark@example.com',      'code' => 'ITD'],
            ['name' => 'Elena Flores',    'email' => 'elena@example.com',     'code' => 'HRD'],
            ['name' => 'Ramon Bautista',  'email' => 'ramon@example.com',     'code' => 'HRD'],
            ['name' => 'Grace Aquino',    'email' => 'grace@example.com',     'code' => 'PDO'],
            ['name' => 'Dennis Torres',   'email' => 'dennis@example.com',    'code' => 'PDO'],
        ];

        $createdUsers = [];
        foreach ($users as $u) {
            $createdUsers[$u['email']] = User::firstOrCreate(
                ['email' => $u['email']],
                [
                    'name'              => $u['name'],
                    'password'          => Hash::make('password'),
                    'role'              => UserRole::EndUser,
                    'office_id'         => $offices[$u['code']]->id,
                    'email_verified_at' => now(),
                ]
            );
        }

        // ── Items (25 items spread across offices) ────────────────────────────
        $itemsData = [
            ['name' => 'Office Chair',           'description' => 'Ergonomic swivel chair with lumbar support.',    'year' => 2024, 'code' => 'ODG', 'qty' => 10],
            ['name' => 'Executive Desk',         'description' => 'L-shaped executive desk with drawers.',          'year' => 2024, 'code' => 'ODG', 'qty' => 4],
            ['name' => 'Filing Cabinet',         'description' => '4-drawer steel filing cabinet.',                 'year' => 2023, 'code' => 'FAD', 'qty' => 8],
            ['name' => 'Accounting Ledger',      'description' => 'Official accounting ledger books.',              'year' => 2025, 'code' => 'FAD', 'qty' => 20],
            ['name' => 'Receipt Printer',        'description' => 'Thermal receipt printer for transactions.',      'year' => 2024, 'code' => 'FAD', 'qty' => 5],
            ['name' => 'Desktop Computer',       'description' => 'Core i7 desktop unit with 16GB RAM.',            'year' => 2025, 'code' => 'ITD', 'qty' => 15],
            ['name' => 'Laptop',                 'description' => '14-inch laptop for field operations.',           'year' => 2025, 'code' => 'ITD', 'qty' => 10],
            ['name' => 'Network Switch',         'description' => '24-port gigabit managed switch.',                'year' => 2024, 'code' => 'ITD', 'qty' => 3],
            ['name' => 'UPS Battery Backup',     'description' => '1000VA uninterruptible power supply.',          'year' => 2024, 'code' => 'ITD', 'qty' => 6],
            ['name' => 'Webcam HD',              'description' => '1080p webcam for video conferencing.',           'year' => 2025, 'code' => 'ITD', 'qty' => 12],
            ['name' => 'Employee ID Printer',    'description' => 'Card printer for employee ID production.',       'year' => 2023, 'code' => 'HRD', 'qty' => 2],
            ['name' => 'Paper Shredder',         'description' => 'Cross-cut shredder for confidential documents.', 'year' => 2024, 'code' => 'HRD', 'qty' => 3],
            ['name' => 'Bulletin Board',         'description' => 'Cork bulletin board 4x3 feet.',                  'year' => 2023, 'code' => 'HRD', 'qty' => 5],
            ['name' => 'HR Policy Binder',       'description' => 'Official HR policy and procedures manual.',      'year' => 2025, 'code' => 'HRD', 'qty' => 30],
            ['name' => 'Whiteboard',             'description' => '6-foot magnetic whiteboard with markers.',       'year' => 2024, 'code' => 'PDO', 'qty' => 4],
            ['name' => 'Projector',              'description' => 'HD projector for presentations.',                'year' => 2024, 'code' => 'PDO', 'qty' => 3],
            ['name' => 'Drafting Table',         'description' => 'Adjustable drafting table for planning staff.',  'year' => 2023, 'code' => 'PDO', 'qty' => 6],
            ['name' => 'Survey Equipment Set',   'description' => 'Total station and accessories for surveys.',     'year' => 2025, 'code' => 'PDO', 'qty' => 2],
            ['name' => 'Multi-function Printer', 'description' => 'A3/A4 printer, scanner, copier combo.',         'year' => 2024, 'code' => 'FAD', 'qty' => 4],
            ['name' => 'Air Conditioning Unit',  'description' => '2.0 HP split-type aircon.',                     'year' => 2023, 'code' => 'ODG', 'qty' => 5],
            ['name' => 'Conference Table',       'description' => '10-seater oval conference table.',               'year' => 2024, 'code' => 'ODG', 'qty' => 2],
            ['name' => 'External Hard Drive',    'description' => '2TB portable external drive for backups.',      'year' => 2025, 'code' => 'ITD', 'qty' => 8],
            ['name' => 'Fire Extinguisher',      'description' => '10lbs dry chemical fire extinguisher.',         'year' => 2025, 'code' => 'HRD', 'qty' => 10],
            ['name' => 'Label Maker',            'description' => 'Electronic label printer for asset tagging.',   'year' => 2024, 'code' => 'FAD', 'qty' => 3],
            ['name' => 'Electric Fan',           'description' => 'Industrial standing electric fan.',             'year' => 2023, 'code' => 'PDO', 'qty' => 7],
        ];

        $createdItems = [];
        foreach ($itemsData as $i) {
            $createdItems[] = Item::firstOrCreate(
                ['name' => $i['name'], 'office_id' => $offices[$i['code']]->id],
                [
                    'description'           => $i['description'],
                    'year'                  => $i['year'],
                    'office_id'             => $offices[$i['code']]->id,
                    'quantity'              => $i['qty'],
                    'quantity_delivered'    => 0,
                    'quantity_requested'    => 0,
                    'quantity_distributed'  => 0,
                    'created_by'            => $operator->id,
                ]
            );
        }

        // ── Item Requests ─────────────────────────────────────────────────────
        // Statuses: pending (8), approved (8), rejected (4), + 5 with schedules
        $requests = [
            // Pending
            ['user' => 'maria@example.com',  'item' => 'Office Chair',           'qty' => 2, 'reason' => 'New staff onboarding requires additional seating.',             'status' => RequestStatus::Pending],
            ['user' => 'jose@example.com',   'item' => 'Air Conditioning Unit',  'qty' => 1, 'reason' => 'Existing unit is defective and needs replacement.',             'status' => RequestStatus::Pending],
            ['user' => 'ana@example.com',    'item' => 'Multi-function Printer', 'qty' => 1, 'reason' => 'Current printer is non-functional.',                            'status' => RequestStatus::Pending],
            ['user' => 'carlos@example.com', 'item' => 'Accounting Ledger',      'qty' => 5, 'reason' => 'Required for Q3 financial reporting.',                          'status' => RequestStatus::Pending],
            ['user' => 'liza@example.com',   'item' => 'Webcam HD',              'qty' => 3, 'reason' => 'Remote meetings require better camera quality.',                'status' => RequestStatus::Pending],
            ['user' => 'mark@example.com',   'item' => 'External Hard Drive',    'qty' => 2, 'reason' => 'System backup drives needed for disaster recovery.',            'status' => RequestStatus::Pending],
            ['user' => 'elena@example.com',  'item' => 'HR Policy Binder',       'qty' => 10,'reason' => 'Distribution to all division heads for compliance review.',    'status' => RequestStatus::Pending],
            ['user' => 'ramon@example.com',  'item' => 'Bulletin Board',         'qty' => 2, 'reason' => 'Needed for posting HR announcements in two areas.',             'status' => RequestStatus::Pending],

            // Approved
            ['user' => 'grace@example.com',  'item' => 'Projector',              'qty' => 1, 'reason' => 'Required for monthly planning presentations.',                  'status' => RequestStatus::Approved],
            ['user' => 'dennis@example.com', 'item' => 'Whiteboard',             'qty' => 1, 'reason' => 'Brainstorming sessions need a larger surface.',                 'status' => RequestStatus::Approved],
            ['user' => 'maria@example.com',  'item' => 'Filing Cabinet',         'qty' => 2, 'reason' => 'Archive storage for completed project documents.',              'status' => RequestStatus::Approved],
            ['user' => 'liza@example.com',   'item' => 'Laptop',                 'qty' => 2, 'reason' => 'Field technicians need portable workstations.',                 'status' => RequestStatus::Approved],
            ['user' => 'carlos@example.com', 'item' => 'Receipt Printer',        'qty' => 1, 'reason' => 'Cashier unit printer is broken.',                              'status' => RequestStatus::Approved],
            ['user' => 'elena@example.com',  'item' => 'Paper Shredder',         'qty' => 1, 'reason' => 'Secure disposal of confidential personnel files.',             'status' => RequestStatus::Approved],
            ['user' => 'grace@example.com',  'item' => 'Drafting Table',         'qty' => 2, 'reason' => 'Additional staff assigned to planning section.',               'status' => RequestStatus::Approved],
            ['user' => 'mark@example.com',   'item' => 'UPS Battery Backup',     'qty' => 2, 'reason' => 'Server room needs additional power protection.',               'status' => RequestStatus::Approved],

            // Rejected
            ['user' => 'jose@example.com',   'item' => 'Conference Table',       'qty' => 1, 'reason' => 'Upgrade meeting room furniture.',                              'status' => RequestStatus::Rejected, 'notes' => 'Budget for furniture is not available this quarter.'],
            ['user' => 'ana@example.com',    'item' => 'Label Maker',            'qty' => 2, 'reason' => 'Asset labeling project.',                                      'status' => RequestStatus::Rejected, 'notes' => 'Existing label makers in FAD are still serviceable.'],
            ['user' => 'ramon@example.com',  'item' => 'Employee ID Printer',    'qty' => 1, 'reason' => 'Backup ID printer for high-volume periods.',                   'status' => RequestStatus::Rejected, 'notes' => 'Request deferred to next procurement cycle.'],
            ['user' => 'dennis@example.com', 'item' => 'Survey Equipment Set',   'qty' => 1, 'reason' => 'Additional set for parallel survey operations.',               'status' => RequestStatus::Rejected, 'notes' => 'Only one active project at a time; current set is sufficient.'],
        ];

        $createdRequests = [];
        foreach ($requests as $r) {
            $user = $createdUsers[$r['user']];
            $item = collect($createdItems)->firstWhere('name', $r['item']);

            $req = ItemRequest::firstOrCreate(
                ['user_id' => $user->id, 'item_id' => $item->id, 'status' => $r['status']],
                [
                    'quantity_requested' => $r['qty'],
                    'reason'             => $r['reason'],
                    'operator_notes'     => $r['notes'] ?? null,
                    'reviewed_by'        => in_array($r['status'], [RequestStatus::Approved, RequestStatus::Rejected]) ? $operator->id : null,
                    'reviewed_at'        => in_array($r['status'], [RequestStatus::Approved, RequestStatus::Rejected]) ? now()->subDays(rand(1, 7)) : null,
                ]
            );

            $createdRequests[] = ['model' => $req, 'status' => $r['status']];
        }

        // ── Delivery Schedules for Approved Requests ─────────────────────────
        $approvedRequests = collect($createdRequests)
            ->filter(fn ($r) => $r['status'] === RequestStatus::Approved)
            ->pluck('model');

        $scheduleConfigs = [
            ['days' => -5,  'status' => DeliveryStatus::Delivered, 'delivered_at' => true,  'notes' => 'Delivered on time. All units in good condition.'],
            ['days' => -2,  'status' => DeliveryStatus::Delivered, 'delivered_at' => true,  'notes' => 'Delivery completed. Recipient signed acknowledgment.'],
            ['days' => 2,   'status' => DeliveryStatus::Scheduled, 'delivered_at' => false, 'notes' => 'Coordinate with requesting office for receiving.'],
            ['days' => 5,   'status' => DeliveryStatus::Scheduled, 'delivered_at' => false, 'notes' => null],
            ['days' => 7,   'status' => DeliveryStatus::Scheduled, 'delivered_at' => false, 'notes' => 'Items will be packed and labeled before delivery.'],
            ['days' => 10,  'status' => DeliveryStatus::Scheduled, 'delivered_at' => false, 'notes' => null],
            ['days' => -10, 'status' => DeliveryStatus::Cancelled, 'delivered_at' => false, 'notes' => 'Cancelled due to requesting office relocation.'],
            ['days' => 14,  'status' => DeliveryStatus::Scheduled, 'delivered_at' => false, 'notes' => 'Awaiting confirmation from logistics.'],
        ];

        foreach ($approvedRequests->take(8) as $index => $request) {
            $config = $scheduleConfigs[$index];

            $existing = DeliverySchedule::where('item_request_id', $request->id)->first();
            if ($existing) continue;

            DeliverySchedule::create([
                'item_request_id' => $request->id,
                'operator_id'     => $operator->id,
                'scheduled_date'  => now()->addDays($config['days'])->format('Y-m-d'),
                'delivered_at'    => $config['delivered_at'] ? now()->addDays($config['days']) : null,
                'status'          => $config['status'],
                'notes'           => $config['notes'],
            ]);
        }
    }
}
