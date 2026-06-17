import { LucideIcon } from 'lucide-react';

export interface Auth {
    user: User;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    url: string;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    flash: { success: string | null; error: string | null };
    chat_unread: number;
    [key: string]: unknown;
}

export interface Office {
    id: number;
    name: string;
    code: string;
}

export interface User {
    id: number;
    name: string;
    username: string;
    email: string;
    avatar?: string;
    role: 'admin' | 'operator' | 'end_user';
    office_id: number | null;
    office?: Office | null;
    is_active: boolean;
    password_reset_requested_at: string | null;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
}

export interface Item {
    id: number;
    name: string;
    description: string | null;
    year: number;
    office_id: number;
    office?: Office;
    quantity: number;
    quantity_delivered: number;
    quantity_requested: number;
    quantity_distributed: number;
    created_by: number;
    created_at: string;
    updated_at: string;
    available_qty?: number;
}

export type RequestStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';
export type DeliveryStatus = 'scheduled' | 'delivered' | 'cancelled';

export interface DeliverySchedule {
    id: number;
    item_request_id: number;
    item_request?: ItemRequest;
    operator_id: number;
    operator?: User;
    scheduled_date: string;
    delivered_at: string | null;
    status: DeliveryStatus;
    notes: string | null;
    created_at: string;
    updated_at: string;
}

export interface ItemRequest {
    id: number;
    user_id: number;
    user?: User;
    item_id: number;
    item?: Item;
    quantity_requested: number;
    reason: string | null;
    status: RequestStatus;
    operator_notes: string | null;
    cancellation_remarks: string | null;
    reviewed_by: number | null;
    reviewer?: User | null;
    reviewed_at: string | null;
    delivery_schedule?: DeliverySchedule | null;
    created_at: string;
    updated_at: string;
}

export interface ItemDelivery {
    id: number;
    item_id: number;
    item?: Item;
    recorded_by: number;
    recorder?: User;
    quantity: number;
    supplier_name: string;
    delivery_date: string;
    created_at: string;
    updated_at: string;
}

export interface ChatUser {
    id: number;
    name: string;
    role: string;
}

export interface MessageReceipt {
    user_id: number;
    delivered_at: string | null;
    seen_at: string | null;
}

export interface ChatMessage {
    id: number;
    conversation_id: number;
    sender_id: number;
    body: string;
    created_at: string;
    sender: { id: number; name: string };
    receipts: MessageReceipt[];
}

export interface ConversationSummary {
    id: number;
    other_user: { id: number; name: string } | null;
    last_message: { body: string; sender_id: number; created_at: string } | null;
    unread_count: number;
}

export interface PaginatedData<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
    links: { url: string | null; label: string; active: boolean }[];
}
