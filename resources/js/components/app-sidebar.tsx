import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem, type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { BoxIcon, CalendarCheck, ClipboardList, LayoutGrid, PackageSearch, Send } from 'lucide-react';
import AppLogo from './app-logo';

const operatorNavItems: NavItem[] = [
    { title: 'Dashboard',        url: '/operator/dashboard',  icon: LayoutGrid },
    { title: 'Manage Items',     url: '/operator/items',      icon: BoxIcon },
    { title: 'Requests',         url: '/operator/requests',   icon: ClipboardList },
];

const endUserNavItems: NavItem[] = [
    { title: 'Dashboard',        url: '/dashboard',           icon: LayoutGrid },
    { title: 'Browse Items',     url: '/my/items',            icon: PackageSearch },
    { title: 'My Requests',      url: '/my/requests',         icon: Send },
];

const footerNavItems: NavItem[] = [
    { title: 'Delivery Schedules', url: '/operator/requests', icon: CalendarCheck },
];

export function AppSidebar() {
    const { auth } = usePage<SharedData>().props;
    const isOperator = auth.user?.role === 'operator';
    const navItems = isOperator ? operatorNavItems : endUserNavItems;

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={isOperator ? '/operator/dashboard' : '/dashboard'} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={navItems} />
            </SidebarContent>

            <SidebarFooter>
                {isOperator && <NavFooter items={footerNavItems} className="mt-auto" />}
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
