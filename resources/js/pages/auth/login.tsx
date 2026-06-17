import { Head, useForm } from '@inertiajs/react';
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Checkbox from '@mui/material/Checkbox';
import CircularProgress from '@mui/material/CircularProgress';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import InputAdornment from '@mui/material/InputAdornment';
import Link from '@mui/material/Link';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { FormEventHandler } from 'react';

interface LoginForm {
    username: string;
    password: string;
    remember: boolean;
    [key: string]: string | boolean;
}

interface LoginProps {
    status?: string;
    canResetPassword: boolean;
}

const GREEN_DARK   = '#1a4d1e';
const GREEN_MAIN   = '#2e7d32';
const GREEN_LIGHT  = '#43a047';

export default function Login({ status, canResetPassword }: LoginProps) {
    const { data, setData, post, processing, errors, reset } = useForm<LoginForm>({
        username: '',
        password: '',
        remember: false,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                position: 'relative',
                backgroundImage: 'url(/images/provinceBackground.jpg)',
                backgroundSize: 'cover',
                backgroundPosition: 'center top',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                py: 4,
            }}
        >
            <Head title="Log in" />

            {/*
             * Light overlay — keeps the Provincial Capitol subtly visible
             * while ensuring the login card remains easy to read.
             */}
            <Box
                sx={{
                    position: 'absolute',
                    inset: 0,
                    backgroundColor: 'rgba(232, 245, 233, 0.70)',
                    backdropFilter: 'blur(1.5px)',
                    WebkitBackdropFilter: 'blur(1.5px)',
                }}
            />

            <Container maxWidth="xs" sx={{ position: 'relative', zIndex: 1 }}>

                {status && (
                    <Alert severity="success" sx={{ mb: 2, borderRadius: 2 }}>
                        {status}
                    </Alert>
                )}

                {/* overflow: visible lets the logo float above the card edge */}
                <Card
                    sx={{
                        borderRadius: '18px',
                        overflow: 'visible',
                        boxShadow: '0 16px 48px rgba(26, 77, 30, 0.18), 0 4px 12px rgba(0,0,0,0.10)',
                    }}
                >
                    {/* ─── Green header ──────────────────────────────────────── */}
                    <Box
                        sx={{
                            background: `linear-gradient(140deg, ${GREEN_DARK} 0%, ${GREEN_MAIN} 60%, ${GREEN_LIGHT} 100%)`,
                            borderRadius: '18px 18px 0 0',
                            pt: 4,
                            pb: '54px',
                            px: 3,
                            textAlign: 'center',
                        }}
                    >
                        <Typography
                            variant="overline"
                            sx={{
                                color: 'rgba(255,255,255,0.65)',
                                letterSpacing: 3,
                                fontSize: '0.6rem',
                                display: 'block',
                            }}
                        >
                            PROVINCE OF NEGROS OCCIDENTAL
                        </Typography>
                        <Typography
                            variant="h5"
                            sx={{ color: 'white', fontWeight: 800, mt: 0.25, letterSpacing: 1 }}
                        >
                            PSDS
                        </Typography>
                        <Typography
                            variant="body2"
                            sx={{ color: 'rgba(255,255,255,0.75)', mt: 0.5, fontSize: '0.72rem', letterSpacing: 0.3 }}
                        >
                            Procurement Supply Distribution System
                        </Typography>
                    </Box>

                    {/* ─── Form body ─────────────────────────────────────────── */}
                    <Box sx={{ px: 4, pt: 0, pb: 4, bgcolor: 'white', borderRadius: '0 0 18px 18px' }}>

                        {/* ── Abanse Negrense logo — floats between header and form ── */}
                        <Box sx={{ display: 'flex', justifyContent: 'center', mt: '-46px', mb: 2.5 }}>
                            <Avatar
                                sx={{
                                    width: 92,
                                    height: 92,
                                    border: '4px solid white',
                                    bgcolor: 'white',
                                    boxShadow: `0 6px 20px rgba(26, 77, 30, 0.28)`,
                                    p: '6px',
                                }}
                            >
                                <Box
                                    component="img"
                                    src="/images/abanse_logo.png"
                                    alt="Abanse Negrense"
                                    sx={{
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'contain',
                                        display: 'block',
                                    }}
                                />
                            </Avatar>
                        </Box>

                        <Typography
                            variant="h6"
                            align="center"
                            sx={{ fontWeight: 700, color: 'text.primary', lineHeight: 1.3 }}
                        >
                            Sign in to your account
                        </Typography>
                        <Typography
                            variant="body2"
                            align="center"
                            color="text.secondary"
                            sx={{ mt: 0.5, mb: 3.5 }}
                        >
                            Enter your credentials to continue
                        </Typography>

                        <Box component="form" onSubmit={submit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>

                            {/* Username */}
                            <TextField
                                fullWidth
                                required
                                autoFocus
                                label="Username"
                                type="text"
                                autoComplete="username"
                                tabIndex={1}
                                placeholder="your_username"
                                value={data.username}
                                onChange={(e) => setData('username', e.target.value)}
                                error={!!errors.username}
                                helperText={errors.username}
                                slotProps={{
                                    input: {
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <AccountCircleOutlinedIcon
                                                    fontSize="small"
                                                    sx={{ color: errors.username ? 'error.main' : 'text.disabled' }}
                                                />
                                            </InputAdornment>
                                        ),
                                    },
                                }}
                            />

                            {/* Password */}
                            <Box>
                                <Box
                                    sx={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        mb: 0.75,
                                    }}
                                >
                                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                        Password
                                    </Typography>
                                    {canResetPassword && (
                                        <Link
                                            href={route('password.request')}
                                            variant="body2"
                                            tabIndex={5}
                                            sx={{
                                                fontWeight: 500,
                                                color: GREEN_MAIN,
                                                textDecoration: 'none',
                                                '&:hover': { textDecoration: 'underline' },
                                            }}
                                        >
                                            Forgot password?
                                        </Link>
                                    )}
                                </Box>
                                <TextField
                                    fullWidth
                                    required
                                    type="password"
                                    autoComplete="current-password"
                                    tabIndex={2}
                                    placeholder="••••••••"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    error={!!errors.password}
                                    helperText={errors.password}
                                    slotProps={{
                                        input: {
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <LockOutlinedIcon
                                                        fontSize="small"
                                                        sx={{ color: errors.password ? 'error.main' : 'text.disabled' }}
                                                    />
                                                </InputAdornment>
                                            ),
                                        },
                                    }}
                                />
                            </Box>

                            {/* Remember me */}
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        checked={data.remember}
                                        onChange={(e) => setData('remember', e.target.checked)}
                                        tabIndex={3}
                                        size="small"
                                        sx={{
                                            color: GREEN_MAIN,
                                            '&.Mui-checked': { color: GREEN_MAIN },
                                        }}
                                    />
                                }
                                label={<Typography variant="body2">Remember me</Typography>}
                                sx={{ mt: -1, mb: -0.5 }}
                            />

                            {/* Submit */}
                            <Button
                                type="submit"
                                variant="contained"
                                fullWidth
                                size="large"
                                tabIndex={4}
                                disabled={processing}
                                startIcon={processing ? <CircularProgress size={18} color="inherit" /> : null}
                                sx={{
                                    py: 1.5,
                                    fontWeight: 700,
                                    fontSize: '0.95rem',
                                    borderRadius: '10px',
                                    background: `linear-gradient(135deg, ${GREEN_DARK} 0%, ${GREEN_MAIN} 100%)`,
                                    boxShadow: '0 4px 16px rgba(26, 77, 30, 0.38)',
                                    '&:hover': {
                                        background: `linear-gradient(135deg, #133b16 0%, #276929 100%)`,
                                        boxShadow: '0 6px 20px rgba(26, 77, 30, 0.48)',
                                    },
                                    '&:disabled': { opacity: 0.65 },
                                }}
                            >
                                {processing ? 'Signing in…' : 'Sign In'}
                            </Button>

                            <Divider sx={{ my: 0.5 }} />

                            <Typography variant="body2" align="center" color="text.secondary">
                                Don't have an account?{' '}
                                <Link
                                    href={route('register')}
                                    tabIndex={5}
                                    sx={{
                                        fontWeight: 600,
                                        color: GREEN_MAIN,
                                        textDecoration: 'none',
                                        '&:hover': { textDecoration: 'underline' },
                                    }}
                                >
                                    Create one
                                </Link>
                            </Typography>
                        </Box>
                    </Box>
                </Card>

                <Typography
                    variant="caption"
                    color="text.disabled"
                    sx={{ display: 'block', textAlign: 'center', mt: 3 }}
                >
                    © {new Date().getFullYear()} Provincial Government of Occidental Negros. All rights reserved.
                </Typography>
            </Container>
        </Box>
    );
}
