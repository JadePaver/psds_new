import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import SearchIcon from '@mui/icons-material/Search';
import VerifiedIcon from '@mui/icons-material/Verified';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';

const features = [
    {
        icon: <Inventory2Icon sx={{ fontSize: 36, color: 'primary.main' }} />,
        title: 'Item Management',
        description: 'Track every item assigned to each office — quantities, delivery status, and full history in one place.',
    },
    {
        icon: <AssignmentTurnedInIcon sx={{ fontSize: 36, color: 'success.main' }} />,
        title: 'Request & Approval',
        description: 'End users submit requests; operators review, approve or reject them with notes — all in real time.',
    },
    {
        icon: <CalendarMonthIcon sx={{ fontSize: 36, color: 'warning.main' }} />,
        title: 'Delivery Scheduling',
        description: 'Schedule deliveries after approval, track dispatch and completion dates, and mark items as delivered.',
    },
    {
        icon: <SearchIcon sx={{ fontSize: 36, color: 'info.main' }} />,
        title: 'Full Visibility',
        description: 'Operators see all requests across offices. End users track exactly where their requests stand.',
    },
    {
        icon: <VerifiedIcon sx={{ fontSize: 36, color: 'secondary.main' }} />,
        title: 'Role-Based Access',
        description: 'Operators manage the system. End users interact only with their assigned office inventory.',
    },
    {
        icon: <LocalShippingIcon sx={{ fontSize: 36, color: 'error.main' }} />,
        title: 'Delivery Tracking',
        description: 'Monitor scheduled, in-transit, and delivered shipments with timestamped audit trails.',
    },
];

export default function Welcome() {
    const { auth } = usePage<SharedData>().props;

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
            <Head title="InvTrack — Inventory & Delivery Request System" />
            {/* Navbar */}
            <AppBar position="static" elevation={0} sx={{ bgcolor: 'background.paper', borderBottom: '1px solid', borderColor: 'divider' }}>
                <Toolbar>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1 }}>
                        <Inventory2Icon sx={{ color: 'primary.main', fontSize: 28 }} />
                        <Typography variant="h6" sx={{ fontWeight: 700, color: 'primary.main' }}>InvTrack</Typography>
                        <Chip label="v1.0" size="small" variant="outlined" sx={{ ml: 1 }} />
                    </Box>
                    <Stack direction="row" spacing={1}>
                        {auth.user ? (
                            <Button variant="contained" component={Link} href={route('dashboard')}>Go to Dashboard</Button>
                        ) : (
                            <>
                                <Button variant="outlined" component={Link} href={route('login')}>Log in</Button>
                                <Button variant="contained" component={Link} href={route('register')}>Get Started</Button>
                            </>
                        )}
                    </Stack>
                </Toolbar>
            </AppBar>

            {/* Hero */}
            <Box sx={{ bgcolor: 'primary.main', color: 'white', py: { xs: 8, md: 12 } }}>
                <Container maxWidth="md" sx={{ textAlign: 'center' }}>
                    <Chip label="Inventory & Delivery Management" sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white', mb: 3, fontWeight: 600 }} />
                    <Typography variant="h2" sx={{ fontWeight: 800, mb: 2, fontSize: { xs: '2rem', md: '3rem' } }}>
                        Manage Inventory.<br />Track Deliveries.
                    </Typography>
                    <Typography variant="h6" sx={{ opacity: 0.85, mb: 4, fontWeight: 400, maxWidth: 560, mx: 'auto' }}>
                        A streamlined system for offices to manage item inventory, submit delivery requests, and track fulfilment — all in one place.
                    </Typography>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ justifyContent: 'center' }}>
                        {auth.user ? (
                            <Button size="large" variant="contained"
                                sx={{ bgcolor: 'white', color: 'primary.main', '&:hover': { bgcolor: 'grey.100' } }}
                                component={Link} href={route('dashboard')}>
                                Open Dashboard
                            </Button>
                        ) : (
                            <>
                                <Button size="large" variant="contained"
                                    sx={{ bgcolor: 'white', color: 'primary.main', '&:hover': { bgcolor: 'grey.100' } }}
                                    component={Link} href={route('register')}>
                                    Get Started Free
                                </Button>
                                <Button size="large" variant="outlined"
                                    sx={{ borderColor: 'rgba(255,255,255,0.6)', color: 'white', '&:hover': { bgcolor: 'primary.dark', borderColor: 'white' } }}
                                    component={Link} href={route('login')}>
                                    Sign In
                                </Button>
                            </>
                        )}
                    </Stack>
                </Container>
            </Box>

            {/* Stats bar */}
            <Box sx={{ bgcolor: 'grey.50', borderBottom: '1px solid', borderColor: 'divider' }}>
                <Container maxWidth="lg">
                    <Grid container sx={{ textAlign: 'center' }}>
                        {[
                            { label: 'Offices Supported', value: 'Multi-Office' },
                            { label: 'Request Workflow', value: 'Approve / Reject' },
                            { label: 'Delivery States', value: 'Scheduled → Delivered' },
                            { label: 'Access Control', value: 'Role-Based' },
                        ].map(({ label, value }, i) => (
                            <Grid key={label} size={{ xs: 6, md: 3 }}
                                sx={{ py: 3, borderRight: i < 3 ? { md: '1px solid' } : 'none', borderColor: 'divider' }}>
                                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'primary.main' }}>{value}</Typography>
                                <Typography variant="caption" color="text.secondary">{label}</Typography>
                            </Grid>
                        ))}
                    </Grid>
                </Container>
            </Box>

            {/* Features */}
            <Container maxWidth="lg" sx={{ py: { xs: 6, md: 10 } }}>
                <Box sx={{ textAlign: 'center', mb: 6 }}>
                    <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>Everything you need</Typography>
                    <Typography variant="body1" color="text.secondary">
                        Built for operators and end-users to collaborate efficiently on inventory and deliveries.
                    </Typography>
                </Box>
                <Grid container spacing={3}>
                    {features.map((f) => (
                        <Grid key={f.title} size={{ xs: 12, sm: 6, md: 4 }}>
                            <Card sx={{ height: '100%', transition: 'box-shadow 0.2s', '&:hover': { boxShadow: 6 } }}>
                                <CardContent sx={{ p: 3 }}>
                                    <Box sx={{ mb: 2 }}>{f.icon}</Box>
                                    <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>{f.title}</Typography>
                                    <Typography variant="body2" color="text.secondary">{f.description}</Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            </Container>

            <Divider />

            {/* How it works */}
            <Box sx={{ bgcolor: 'grey.50', py: { xs: 6, md: 10 } }}>
                <Container maxWidth="md">
                    <Box sx={{ textAlign: 'center', mb: 6 }}>
                        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>How it works</Typography>
                        <Typography variant="body1" color="text.secondary">A simple three-step workflow from request to delivery.</Typography>
                    </Box>
                    <Stack spacing={3}>
                        {[
                            { step: '01', title: 'Browse & Request', desc: 'End users browse items assigned to their office and submit a request with quantity and reason.' },
                            { step: '02', title: 'Review & Approve', desc: 'Operators review incoming requests, add notes, then approve or reject them instantly.' },
                            { step: '03', title: 'Schedule & Deliver', desc: 'Approved requests are scheduled for delivery. Operators mark items as delivered when complete.' },
                        ].map(({ step, title, desc }) => (
                            <Box key={step} sx={{ display: 'flex', gap: 3, alignItems: 'flex-start' }}>
                                <Box sx={{ bgcolor: 'primary.main', color: 'white', borderRadius: '50%', width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                    <Typography variant="caption" sx={{ fontWeight: 700, fontSize: '0.75rem' }}>{step}</Typography>
                                </Box>
                                <Box sx={{ pt: 0.5 }}>
                                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>{title}</Typography>
                                    <Typography variant="body2" color="text.secondary">{desc}</Typography>
                                </Box>
                            </Box>
                        ))}
                    </Stack>
                </Container>
            </Box>

            {/* CTA */}
            {!auth.user && (
                <Box sx={{ bgcolor: 'primary.main', color: 'white', py: { xs: 6, md: 8 }, textAlign: 'center' }}>
                    <Container maxWidth="sm">
                        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>Ready to get started?</Typography>
                        <Typography sx={{ opacity: 0.85, mb: 4 }}>
                            Create your account and streamline your office inventory today.
                        </Typography>
                        <Button size="large" variant="contained"
                            sx={{ bgcolor: 'white', color: 'primary.main', px: 5, '&:hover': { bgcolor: 'grey.100' } }}
                            component={Link} href={route('register')}>
                            Create Free Account
                        </Button>
                    </Container>
                </Box>
            )}

            {/* Footer */}
            <Box sx={{ bgcolor: 'grey.900', color: 'grey.500', py: 3, textAlign: 'center' }}>
                <Typography variant="body2">
                    © {new Date().getFullYear()} InvTrack — Inventory &amp; Delivery Request System
                </Typography>
            </Box>
        </Box>
    );
}
