import Inventory2Icon from '@mui/icons-material/Inventory2';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

export default function AuthLayout({ children, title, description }: { children: React.ReactNode; title: string; description: string }) {
    return (
        <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', display: 'flex', alignItems: 'center', justifyContent: 'center', py: 4 }}>
            <Container maxWidth="sm">
                <Box sx={{ textAlign: 'center', mb: 3 }}>
                    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <Inventory2Icon sx={{ color: 'primary.main', fontSize: 32 }} />
                        <Typography variant="h5" sx={{ fontWeight: 700, color: 'primary.main' }}>
                            {import.meta.env.VITE_APP_NAME || 'PSDS'}
                        </Typography>
                    </Box>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>{title}</Typography>
                    <Typography variant="body2" color="text.secondary">{description}</Typography>
                </Box>
                <Card>
                    <CardContent sx={{ p: 4 }}>
                        {children}
                    </CardContent>
                </Card>
            </Container>
        </Box>
    );
}
