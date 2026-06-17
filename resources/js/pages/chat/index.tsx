import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type ChatUser, type ConversationSummary, type SharedData } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import AddCommentIcon from '@mui/icons-material/AddComment';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import Avatar from '@mui/material/Avatar';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import InputAdornment from '@mui/material/InputAdornment';
import List from '@mui/material/List';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import SearchIcon from '@mui/icons-material/Search';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { useState } from 'react';

dayjs.extend(relativeTime);

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Chat', href: '/chat' }];

const roleConfig: Record<string, { label: string; icon: React.ReactElement; color: 'error' | 'primary'; description: string; avatarBg: string }> = {
    admin: {
        label: 'Admin',
        icon: <AdminPanelSettingsIcon fontSize="small" />,
        color: 'error',
        description: 'System administrator — full access to all features',
        avatarBg: 'error.main',
    },
    operator: {
        label: 'Operator',
        icon: <ManageAccountsIcon fontSize="small" />,
        color: 'primary',
        description: 'Manages supply items, requests, and deliveries',
        avatarBg: 'primary.main',
    },
};

function StaffUserItem({ user, selected, onSelect }: { user: ChatUser; selected: boolean; onSelect: (u: ChatUser) => void }) {
    const config = roleConfig[user.role];

    return (
        <Tooltip title={config.description} placement="right" arrow>
            <ListItemButton
                selected={selected}
                onClick={() => onSelect(user)}
                sx={{
                    borderLeft: '3px solid',
                    borderColor: `${config.color}.main`,
                    bgcolor: selected ? `${config.color}.50` : `${config.color}.50`,
                    '&:hover': { bgcolor: `${config.color}.100` },
                    '&.Mui-selected': { bgcolor: `${config.color}.100` },
                    mb: 0.5,
                    borderRadius: '0 4px 4px 0',
                }}
            >
                <ListItemAvatar sx={{ minWidth: 44 }}>
                    <Avatar sx={{ bgcolor: config.avatarBg, width: 34, height: 34, fontSize: 13 }}>
                        {user.name[0]?.toUpperCase()}
                    </Avatar>
                </ListItemAvatar>
                <ListItemText
                    primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="body2" sx={{ fontWeight: 700 }}>{user.name}</Typography>
                            <Chip
                                icon={config.icon}
                                label={config.label}
                                size="small"
                                color={config.color}
                                sx={{ height: 20, fontSize: 10, fontWeight: 700 }}
                            />
                        </Box>
                    }
                    secondary={
                        <Typography variant="caption" color="text.secondary">{config.description}</Typography>
                    }
                />
            </ListItemButton>
        </Tooltip>
    );
}

export default function ChatIndex({ conversations, users }: { conversations: ConversationSummary[]; users: ChatUser[] }) {
    const { auth } = usePage<SharedData>().props;
    const [open, setOpen]         = useState(false);
    const [selected, setSelected] = useState<ChatUser | null>(null);
    const [search, setSearch]     = useState('');
    const [opening, setOpening]   = useState(false);

    const filtered = users.filter((u) => u.name.toLowerCase().includes(search.toLowerCase()));

    const staffUsers   = filtered
        .filter((u) => u.role === 'admin' || u.role === 'operator')
        .sort((a, b) => (a.role === 'admin' ? -1 : 1) - (b.role === 'admin' ? -1 : 1) || a.name.localeCompare(b.name));

    const regularUsers = filtered
        .filter((u) => u.role !== 'admin' && u.role !== 'operator')
        .sort((a, b) => a.name.localeCompare(b.name));

    const closeDialog = () => {
        setOpen(false);
        setSelected(null);
        setSearch('');
    };

    const startChat = () => {
        if (!selected) return;
        setOpening(true);
        router.post('/chat/open', { target_user_id: selected.id }, {
            onFinish: () => { setOpening(false); closeDialog(); },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Chat" />

            <Box sx={{ display: 'flex', gap: 0, height: 'calc(100vh - 112px)', borderRadius: 1, overflow: 'hidden', border: '1px solid', borderColor: 'divider' }}>
                {/* Sidebar */}
                <Box sx={{ width: 300, flexShrink: 0, bgcolor: 'background.paper', display: 'flex', flexDirection: 'column', borderRight: '1px solid', borderColor: 'divider' }}>
                    <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Typography variant="h6" sx={{ fontWeight: 700 }}>Messages</Typography>
                        <Button size="small" variant="contained" startIcon={<AddCommentIcon />} onClick={() => setOpen(true)}>
                            New
                        </Button>
                    </Box>
                    <Divider />
                    {conversations.length === 0 ? (
                        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', p: 3, color: 'text.disabled' }}>
                            <ForumOutlinedIcon sx={{ fontSize: 40, mb: 1 }} />
                            <Typography variant="body2">No conversations yet</Typography>
                        </Box>
                    ) : (
                        <List disablePadding sx={{ flex: 1, overflow: 'auto' }}>
                            {conversations.map((conv) => (
                                <ListItemButton key={conv.id} onClick={() => router.get(`/chat/${conv.id}`)} sx={{ py: 1.5 }}>
                                    <ListItemAvatar>
                                        <Badge badgeContent={conv.unread_count || 0} color="primary" max={99}>
                                            <Avatar sx={{ bgcolor: 'primary.main', width: 40, height: 40, fontSize: 15 }}>
                                                {conv.other_user?.name?.[0]?.toUpperCase()}
                                            </Avatar>
                                        </Badge>
                                    </ListItemAvatar>
                                    <ListItemText
                                        primary={
                                            <Typography variant="body2" sx={{ fontWeight: conv.unread_count ? 700 : 500 }} noWrap>
                                                {conv.other_user?.name ?? 'Unknown'}
                                            </Typography>
                                        }
                                        secondary={
                                            <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
                                                {conv.last_message
                                                    ? (conv.last_message.sender_id === auth.user.id ? 'You: ' : '') + conv.last_message.body
                                                    : 'No messages yet'}
                                            </Typography>
                                        }
                                    />
                                    {conv.last_message && (
                                        <Typography variant="caption" color="text.secondary" sx={{ ml: 1, flexShrink: 0 }}>
                                            {dayjs(conv.last_message.created_at).fromNow(true)}
                                        </Typography>
                                    )}
                                </ListItemButton>
                            ))}
                        </List>
                    )}
                </Box>

                {/* Empty pane */}
                <Box sx={{ flex: 1, bgcolor: 'grey.50', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1.5, color: 'text.disabled' }}>
                    <ForumOutlinedIcon sx={{ fontSize: 64, opacity: 0.2 }} />
                    <Typography variant="h6" color="text.secondary">Select a conversation</Typography>
                    <Typography variant="body2" color="text.disabled">or start a new chat</Typography>
                </Box>
            </Box>

            <Dialog open={open} onClose={closeDialog} maxWidth="xs" fullWidth>
                <DialogTitle>New Chat</DialogTitle>
                <DialogContent sx={{ px: 2, pb: 1 }}>
                    <TextField
                        autoFocus
                        fullWidth
                        size="small"
                        placeholder="Search users…"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        sx={{ mb: 2, mt: 0.5 }}
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon fontSize="small" />
                                    </InputAdornment>
                                ),
                            },
                        }}
                    />

                    {staffUsers.length > 0 && (
                        <>
                            <Typography variant="caption" color="text.secondary" sx={{ px: 1, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.8 }}>
                                Staff
                            </Typography>
                            <List disablePadding sx={{ mt: 0.5, mb: 1 }}>
                                {staffUsers.map((u) => (
                                    <StaffUserItem key={u.id} user={u} selected={selected?.id === u.id} onSelect={setSelected} />
                                ))}
                            </List>
                            {regularUsers.length > 0 && <Divider sx={{ mb: 1 }} />}
                        </>
                    )}

                    {regularUsers.length > 0 && (
                        <>
                            {staffUsers.length > 0 && (
                                <Typography variant="caption" color="text.secondary" sx={{ px: 1, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.8 }}>
                                    Users
                                </Typography>
                            )}
                            <List disablePadding sx={{ mt: 0.5 }}>
                                {regularUsers.map((u) => (
                                    <ListItemButton
                                        key={u.id}
                                        selected={selected?.id === u.id}
                                        onClick={() => setSelected(u)}
                                        sx={{ borderRadius: 1, mb: 0.25 }}
                                    >
                                        <ListItemAvatar sx={{ minWidth: 44 }}>
                                            <Avatar sx={{ bgcolor: 'grey.400', width: 34, height: 34, fontSize: 13 }}>
                                                {u.name[0]?.toUpperCase()}
                                            </Avatar>
                                        </ListItemAvatar>
                                        <ListItemText
                                            primary={<Typography variant="body2" sx={{ fontWeight: 500 }}>{u.name}</Typography>}
                                        />
                                    </ListItemButton>
                                ))}
                            </List>
                        </>
                    )}

                    {filtered.length === 0 && (
                        <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
                            No users found.
                        </Typography>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={closeDialog}>Cancel</Button>
                    <Button variant="contained" disabled={!selected || opening} onClick={startChat}>
                        Open Chat
                    </Button>
                </DialogActions>
            </Dialog>
        </AppLayout>
    );
}
