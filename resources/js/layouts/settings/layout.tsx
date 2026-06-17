import { type NavItem } from '@/types';
import { Link } from '@inertiajs/react';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';

const sidebarNavItems: NavItem[] = [
    {
        title: 'Profile',
        url: '/settings/profile',
        icon: null,
    },
    {
        title: 'Password',
        url: '/settings/password',
        icon: null,
    },
    {
        title: 'Appearance',
        url: '/settings/appearance',
        icon: null,
    },
];

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
    const currentPath = window.location.pathname;

    return (
        <Box>
            <Box sx={{ mb: 3 }}>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>Settings</Typography>
                <Typography variant="body2" color="text.secondary">Manage your profile and account settings</Typography>
            </Box>

            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 4 }}>
                <Box sx={{ width: { xs: '100%', md: 180 }, flexShrink: 0 }}>
                    <List dense disablePadding>
                        {sidebarNavItems.map((item) => (
                            <ListItemButton
                                key={item.url}
                                component={Link}
                                href={item.url}
                                selected={currentPath === item.url}
                                sx={{ borderRadius: 1, mb: 0.5 }}
                            >
                                <ListItemText slotProps={{ primary: { variant: 'body2' } }} primary={item.title} />
                            </ListItemButton>
                        ))}
                    </List>
                </Box>

                <Divider orientation="vertical" flexItem sx={{ display: { xs: 'none', md: 'block' } }} />

                <Box sx={{ flex: 1, maxWidth: 600 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>{children}</Box>
                </Box>
            </Box>
        </Box>
    );
}
