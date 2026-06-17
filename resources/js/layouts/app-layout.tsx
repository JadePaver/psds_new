import { type BreadcrumbItem, type SharedData } from '@/types';
import { Link, router, usePage } from '@inertiajs/react';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import AssessmentIcon from '@mui/icons-material/Assessment';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import DashboardIcon from '@mui/icons-material/Dashboard';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import ListAltIcon from '@mui/icons-material/ListAlt';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import ForumIcon from '@mui/icons-material/Forum';
import PeopleIcon from '@mui/icons-material/People';
import SearchIcon from '@mui/icons-material/Search';
import SendIcon from '@mui/icons-material/Send';
import SummarizeIcon from '@mui/icons-material/Summarize';
import AppBar from '@mui/material/AppBar';
import Avatar from '@mui/material/Avatar';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Collapse from '@mui/material/Collapse';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Toolbar from '@mui/material/Toolbar';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useState } from 'react';

const DRAWER_WIDTH = 240;

type SubNavItem = { label: string; href: string; icon: React.ReactNode };
type NavItemDef = { label: string; href?: string; icon: React.ReactNode; children?: SubNavItem[] };

const adminNav: NavItemDef[] = [
    { label: 'Manage Users', href: '/admin/users',       icon: <PeopleIcon /> },
    { label: 'Manage Items', href: '/operator/items',    icon: <Inventory2Icon /> },
    { label: 'Requests',     href: '/operator/requests', icon: <ListAltIcon /> },
    { label: 'Schedules',    href: '/operator/schedules',icon: <CalendarMonthIcon /> },
];

const operatorNav: NavItemDef[] = [
    { label: 'Dashboard',    href: '/operator/dashboard', icon: <DashboardIcon /> },
    { label: 'Manage Items', href: '/operator/items',     icon: <Inventory2Icon /> },
    { label: 'Requests',     href: '/operator/requests',  icon: <ListAltIcon /> },
    { label: 'Schedules',    href: '/operator/schedules', icon: <CalendarMonthIcon /> },
    {
        label: 'Reports',
        icon: <AssessmentIcon />,
        children: [
            { label: 'Delivery', href: '/operator/reports',       icon: <LocalShippingIcon /> },
            { label: 'Items',    href: '/operator/reports/items', icon: <SummarizeIcon /> },
        ],
    },
];

const userNav: NavItemDef[] = [
    { label: 'Dashboard',    href: '/dashboard',   icon: <DashboardIcon /> },
    { label: 'Browse Items', href: '/my/items',    icon: <SearchIcon /> },
    { label: 'My Requests',  href: '/my/requests', icon: <SendIcon /> },
];

const selectedSx = {
    '&.Mui-selected': { bgcolor: 'primary.main', color: 'white', '& .MuiListItemIcon-root': { color: 'white' } },
    '&.Mui-selected:hover': { bgcolor: 'primary.dark' },
};

interface AppLayoutProps {
    children: React.ReactNode;
    breadcrumbs?: BreadcrumbItem[];
}

export default function AppLayout({ children, breadcrumbs = [] }: AppLayoutProps) {
    const { auth, chat_unread } = usePage<SharedData>().props;
    const isAdmin    = auth.user?.role === 'admin';
    const isOperator = auth.user?.role === 'operator';
    const navItems   = isAdmin ? adminNav : isOperator ? operatorNav : userNav;
    const unread     = (chat_unread as number) ?? 0;
    const currentPath = window.location.pathname;

    const [mobileOpen, setMobileOpen] = useState(false);
    const [anchorEl, setAnchorEl]     = useState<null | HTMLElement>(null);
    const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => ({
        Reports: currentPath.startsWith('/operator/reports'),
    }));

    const toggleGroup = (label: string) =>
        setOpenGroups(prev => ({ ...prev, [label]: !prev[label] }));

    const drawerContent = (
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <Toolbar sx={{ px: 2 }}>
                <Inventory2Icon sx={{ mr: 1, color: 'primary.main' }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'primary.main' }} noWrap>
                    {import.meta.env.VITE_APP_NAME || 'PSDS'}
                </Typography>
            </Toolbar>
            <Divider />

            <List sx={{ flex: 1, pt: 1 }}>
                {navItems.map((item) => {
                    if (item.children) {
                        const isOpen   = openGroups[item.label] ?? false;
                        const isActive = item.children.some(c => currentPath.startsWith(c.href));
                        return (
                            <div key={item.label}>
                                <ListItemButton
                                    onClick={() => toggleGroup(item.label)}
                                    selected={isActive && !isOpen}
                                    sx={{ mx: 1, mb: 0.5, borderRadius: 2, ...selectedSx }}
                                >
                                    <ListItemIcon sx={{ minWidth: 38 }}>{item.icon}</ListItemIcon>
                                    <ListItemText primary={item.label} slotProps={{ primary: { style: { fontSize: 14 } } }} />
                                    {isOpen ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
                                </ListItemButton>
                                <Collapse in={isOpen} timeout="auto" unmountOnExit>
                                    <List component="div" disablePadding>
                                        {item.children.map((child) => (
                                            <ListItemButton
                                                key={child.label}
                                                component={Link}
                                                href={child.href}
                                                selected={currentPath === child.href}
                                                sx={{ pl: 4, mx: 1, mb: 0.25, borderRadius: 2, ...selectedSx }}
                                            >
                                                <ListItemIcon sx={{ minWidth: 34 }}>{child.icon}</ListItemIcon>
                                                <ListItemText primary={child.label} slotProps={{ primary: { style: { fontSize: 13 } } }} />
                                            </ListItemButton>
                                        ))}
                                    </List>
                                </Collapse>
                            </div>
                        );
                    }

                    const active = item.href ? currentPath.startsWith(item.href) : false;
                    const isChat = item.href === '/chat';
                    return (
                        <ListItemButton
                            key={item.label}
                            component={Link}
                            href={item.href!}
                            selected={active}
                            sx={{ mx: 1, mb: 0.5, borderRadius: 2, ...selectedSx }}
                        >
                            <ListItemIcon sx={{ minWidth: 38 }}>
                                {isChat && unread > 0
                                    ? <Badge badgeContent={unread} color="error" max={99}>{item.icon}</Badge>
                                    : item.icon}
                            </ListItemIcon>
                            <ListItemText primary={item.label} slotProps={{ primary: { style: { fontSize: 14 } } }} />
                        </ListItemButton>
                    );
                })}
            </List>

            <Divider />
            <Box sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main', fontSize: 14 }}>
                        {auth.user?.name?.[0]?.toUpperCase()}
                    </Avatar>
                    <Box sx={{ overflow: 'hidden' }}>
                        <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>{auth.user?.name}</Typography>
                        <Chip
                            label={isAdmin ? 'Admin' : isOperator ? 'Operator' : 'End User'}
                            size="small"
                            color={isAdmin ? 'error' : isOperator ? 'primary' : 'default'}
                            sx={{ height: 18, fontSize: 10 }}
                        />
                    </Box>
                </Box>
            </Box>
        </Box>
    );

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
            <AppBar position="fixed" elevation={0} sx={{ zIndex: (t) => t.zIndex.drawer + 1, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'white', color: 'text.primary' }}>
                <Toolbar>
                    <IconButton edge="start" sx={{ mr: 2, display: { md: 'none' } }} onClick={() => setMobileOpen(!mobileOpen)}>
                        <MenuIcon />
                    </IconButton>
                    <Box sx={{ flex: 1 }}>
                        {breadcrumbs.length > 0 && (
                            <Breadcrumbs separator="›">
                                {breadcrumbs.map((b, i) =>
                                    i < breadcrumbs.length - 1 ? (
                                        <Typography key={b.href} variant="body2" component={Link} href={b.href}
                                            sx={{ color: 'text.secondary', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}>
                                            {b.title}
                                        </Typography>
                                    ) : (
                                        <Typography key={b.href} variant="body2" sx={{ fontWeight: 600 }} color="text.primary">{b.title}</Typography>
                                    ),
                                )}
                            </Breadcrumbs>
                        )}
                    </Box>
                    <Tooltip title={`Chat${unread > 0 ? ` (${unread} unread)` : ''}`}>
                        <IconButton component={Link} href="/chat">
                            <Badge badgeContent={unread || 0} color="error" max={99}>
                                <ForumIcon />
                            </Badge>
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Account">
                        <IconButton onClick={(e) => setAnchorEl(e.currentTarget)}>
                            <AccountCircleIcon />
                        </IconButton>
                    </Tooltip>
                    <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
                        <MenuItem component={Link} href="/settings/profile" onClick={() => setAnchorEl(null)}>
                            <AccountCircleIcon fontSize="small" sx={{ mr: 1 }} /> Profile Settings
                        </MenuItem>
                        <Divider />
                        <MenuItem onClick={() => { setAnchorEl(null); router.post('/logout'); }} sx={{ color: 'error.main' }}>
                            <LogoutIcon fontSize="small" sx={{ mr: 1 }} /> Sign Out
                        </MenuItem>
                    </Menu>
                </Toolbar>
            </AppBar>

            <Drawer variant="temporary" open={mobileOpen} onClose={() => setMobileOpen(false)}
                ModalProps={{ keepMounted: true }}
                sx={{ display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': { width: DRAWER_WIDTH } }}>
                {drawerContent}
            </Drawer>

            <Drawer variant="permanent"
                sx={{ display: { xs: 'none', md: 'block' }, width: DRAWER_WIDTH, flexShrink: 0, '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box', borderRight: '1px solid', borderColor: 'divider' } }}>
                {drawerContent}
            </Drawer>

            <Box component="main" sx={{ flex: 1, p: 3, mt: 8, overflow: 'auto' }}>
                {children}
            </Box>
        </Box>
    );
}
