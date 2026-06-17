import echo from '@/echo';
import AppLayout from '@/layouts/app-layout';
import {
    type BreadcrumbItem,
    type ChatMessage,
    type ChatUser,
    type ConversationSummary,
    type MessageReceipt,
    type SharedData,
} from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import AddCommentIcon from '@mui/icons-material/AddComment';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined';
import DoneIcon from '@mui/icons-material/Done';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import SendIcon from '@mui/icons-material/Send';
import Autocomplete from '@mui/material/Autocomplete';
import Avatar from '@mui/material/Avatar';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import List from '@mui/material/List';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import axios from 'axios';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { useCallback, useEffect, useRef, useState } from 'react';

dayjs.extend(relativeTime);

type MsgStatus = 'sent' | 'delivered' | 'seen';

function getMsgStatus(msg: ChatMessage, uid: number): MsgStatus | null {
    if (msg.sender_id !== uid) return null;
    if (msg.receipts.some((r) => r.seen_at)) return 'seen';
    if (msg.receipts.some((r) => r.delivered_at)) return 'delivered';
    return 'sent';
}

function StatusIcon({ status }: { status: MsgStatus | null }) {
    if (!status) return null;
    if (status === 'seen')
        return (
            <Tooltip title="Seen" placement="top">
                <DoneAllIcon sx={{ fontSize: 15, color: '#90caf9', flexShrink: 0 }} />
            </Tooltip>
        );
    if (status === 'delivered')
        return (
            <Tooltip title="Delivered" placement="top">
                <DoneAllIcon sx={{ fontSize: 15, color: 'rgba(255,255,255,0.7)', flexShrink: 0 }} />
            </Tooltip>
        );
    return (
        <Tooltip title="Sent" placement="top">
            <DoneIcon sx={{ fontSize: 15, color: 'rgba(255,255,255,0.7)', flexShrink: 0 }} />
        </Tooltip>
    );
}

interface Props {
    conversations: ConversationSummary[];
    users: ChatUser[];
    conversation: { id: number; other_user: { id: number; name: string } | null };
    messages: ChatMessage[];
}

export default function ChatShow({ conversations: initialConvs, users, conversation, messages: initialMessages }: Props) {
    const { auth } = usePage<SharedData>().props;
    const [messages, setMessages]   = useState<ChatMessage[]>(initialMessages);
    const [convs, setConvs]         = useState<ConversationSummary[]>(initialConvs);
    const [input, setInput]         = useState('');
    const [sending, setSending]     = useState(false);
    const [newOpen, setNewOpen]     = useState(false);
    const [selected, setSelected]   = useState<ChatUser | null>(null);
    const [opening, setOpening]     = useState(false);
    const bottomRef                 = useRef<HTMLDivElement>(null);
    const inputRef                  = useRef<HTMLInputElement>(null);

    const scrollToBottom = useCallback(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, []);

    useEffect(() => { scrollToBottom(); }, [messages.length]);

    const callMarkRead = useCallback(async () => {
        try { await axios.post(`/chat/${conversation.id}/read`); } catch {}
    }, [conversation.id]);

    useEffect(() => {
        callMarkRead();

        const channel = echo.private(`conversation.${conversation.id}`)
            .listen('.MessageSent', (data: { message: ChatMessage }) => {
                setMessages((prev) => {
                    if (prev.some((m) => m.id === data.message.id)) return prev;
                    return [...prev, data.message];
                });
                if (data.message.sender_id !== auth.user.id) {
                    callMarkRead();
                }
            })
            .listen('.MessagesRead', (data: { read_by_user_id: number; message_ids: number[] }) => {
                setMessages((prev) =>
                    prev.map((msg) =>
                        data.message_ids.includes(msg.id)
                            ? {
                                  ...msg,
                                  receipts: msg.receipts.map((r: MessageReceipt) =>
                                      r.user_id === data.read_by_user_id
                                          ? { ...r, seen_at: r.seen_at ?? new Date().toISOString(), delivered_at: r.delivered_at ?? new Date().toISOString() }
                                          : r,
                                  ),
                              }
                            : msg,
                    ),
                );
            })
            .listen('.MessagesDelivered', (data: { delivered_to_user_id: number; message_ids: number[] }) => {
                setMessages((prev) =>
                    prev.map((msg) =>
                        data.message_ids.includes(msg.id)
                            ? {
                                  ...msg,
                                  receipts: msg.receipts.map((r: MessageReceipt) =>
                                      r.user_id === data.delivered_to_user_id
                                          ? { ...r, delivered_at: r.delivered_at ?? new Date().toISOString() }
                                          : r,
                                  ),
                              }
                            : msg,
                    ),
                );
            });

        return () => {
            channel
                .stopListening('.MessageSent')
                .stopListening('.MessagesRead')
                .stopListening('.MessagesDelivered');
            echo.leave(`conversation.${conversation.id}`);
        };
    }, [conversation.id]);

    const sendMessage = async () => {
        const body = input.trim();
        if (!body || sending) return;
        setSending(true);
        setInput('');
        try {
            const { data } = await axios.post('/chat/messages', { conversation_id: conversation.id, body });
            setMessages((prev) => (prev.some((m) => m.id === data.message.id) ? prev : [...prev, data.message]));
        } catch {
            setInput(body);
        } finally {
            setSending(false);
            inputRef.current?.focus();
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
    };

    const startChat = () => {
        if (!selected) return;
        setOpening(true);
        router.post('/chat/open', { target_user_id: selected.id }, { onFinish: () => setOpening(false) });
    };

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Chat', href: '/chat' },
        { title: conversation.other_user?.name ?? 'Conversation', href: `/chat/${conversation.id}` },
    ];

    const grouped = messages.reduce<{ date: string; msgs: ChatMessage[] }[]>((acc, msg) => {
        const d = dayjs(msg.created_at).format('MMMM D, YYYY');
        const last = acc[acc.length - 1];
        if (last?.date === d) last.msgs.push(msg);
        else acc.push({ date: d, msgs: [msg] });
        return acc;
    }, []);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Chat – ${conversation.other_user?.name ?? 'Conversation'}`} />

            <Box sx={{ display: 'flex', height: 'calc(100vh - 112px)', borderRadius: 1, overflow: 'hidden', border: '1px solid', borderColor: 'divider' }}>

                {/* ── Sidebar ── */}
                <Box sx={{ width: 300, flexShrink: 0, bgcolor: 'background.paper', display: 'flex', flexDirection: 'column', borderRight: '1px solid', borderColor: 'divider' }}>
                    <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Typography variant="h6" sx={{ fontWeight: 700 }}>Messages</Typography>
                        <Button size="small" variant="contained" startIcon={<AddCommentIcon />} onClick={() => setNewOpen(true)}>
                            New
                        </Button>
                    </Box>
                    <Divider />
                    {convs.length === 0 ? (
                        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1, color: 'text.disabled' }}>
                            <ForumOutlinedIcon sx={{ fontSize: 36 }} />
                            <Typography variant="body2">No conversations</Typography>
                        </Box>
                    ) : (
                        <List disablePadding sx={{ flex: 1, overflow: 'auto' }}>
                            {convs.map((conv) => (
                                <ListItemButton
                                    key={conv.id}
                                    selected={conv.id === conversation.id}
                                    onClick={() => router.get(`/chat/${conv.id}`)}
                                    sx={{ py: 1.5, '&.Mui-selected': { bgcolor: 'primary.50', borderLeft: '3px solid', borderColor: 'primary.main' } }}
                                >
                                    <ListItemAvatar>
                                        <Badge badgeContent={conv.unread_count || 0} color="primary" max={99}>
                                            <Avatar sx={{ bgcolor: conv.id === conversation.id ? 'primary.main' : 'grey.400', width: 40, height: 40, fontSize: 14 }}>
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

                {/* ── Chat Thread ── */}
                <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, bgcolor: 'grey.50' }}>
                    {/* Header */}
                    <Box sx={{ px: 2.5, py: 1.5, bgcolor: 'background.paper', borderBottom: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <IconButton size="small" onClick={() => router.get('/chat')} sx={{ display: { md: 'none' } }}>
                            <ArrowBackIcon fontSize="small" />
                        </IconButton>
                        <Avatar sx={{ width: 36, height: 36, bgcolor: 'primary.main', fontSize: 13 }}>
                            {conversation.other_user?.name?.[0]?.toUpperCase()}
                        </Avatar>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                            {conversation.other_user?.name ?? 'Unknown'}
                        </Typography>
                    </Box>

                    {/* Messages area */}
                    <Box sx={{ flex: 1, overflow: 'auto', p: 2, display: 'flex', flexDirection: 'column' }}>
                        {messages.length === 0 && (
                            <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Typography variant="body2" color="text.disabled">No messages yet. Say hello! 👋</Typography>
                            </Box>
                        )}

                        {grouped.map(({ date, msgs }) => (
                            <Box key={date}>
                                <Box sx={{ display: 'flex', alignItems: 'center', my: 1.5, gap: 1 }}>
                                    <Box sx={{ flex: 1, height: '1px', bgcolor: 'divider' }} />
                                    <Typography variant="caption" color="text.disabled" sx={{ px: 1, fontSize: 10, whiteSpace: 'nowrap' }}>
                                        {date}
                                    </Typography>
                                    <Box sx={{ flex: 1, height: '1px', bgcolor: 'divider' }} />
                                </Box>

                                {msgs.map((msg, idx) => {
                                    const isMine     = msg.sender_id === auth.user.id;
                                    const status     = getMsgStatus(msg, auth.user.id);
                                    const showAvatar = !isMine && (idx === 0 || msgs[idx - 1]?.sender_id !== msg.sender_id);

                                    return (
                                        <Box
                                            key={msg.id}
                                            sx={{
                                                display: 'flex',
                                                justifyContent: isMine ? 'flex-end' : 'flex-start',
                                                alignItems: 'flex-end',
                                                gap: 0.75,
                                                mb: 0.5,
                                            }}
                                        >
                                            {!isMine && (
                                                <Avatar sx={{ width: 26, height: 26, fontSize: 10, bgcolor: 'grey.400', opacity: showAvatar ? 1 : 0, flexShrink: 0, mb: 0.5 }}>
                                                    {msg.sender.name[0]?.toUpperCase()}
                                                </Avatar>
                                            )}

                                            <Box sx={{ maxWidth: '65%' }}>
                                                <Paper
                                                    elevation={0}
                                                    sx={{
                                                        px: 1.5,
                                                        pt: 0.875,
                                                        pb: 0.5,
                                                        borderRadius: isMine ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                                                        bgcolor: isMine ? 'primary.main' : 'background.paper',
                                                        color: isMine ? 'white' : 'text.primary',
                                                        border: isMine ? 'none' : '1px solid',
                                                        borderColor: 'divider',
                                                        wordBreak: 'break-word',
                                                    }}
                                                >
                                                    <Typography variant="body2" sx={{ lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
                                                        {msg.body}
                                                    </Typography>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 0.4, mt: 0.25 }}>
                                                        <Typography
                                                            variant="caption"
                                                            sx={{
                                                                fontSize: '10px',
                                                                color: isMine ? 'rgba(255,255,255,0.65)' : 'text.disabled',
                                                                lineHeight: 1,
                                                            }}
                                                        >
                                                            {dayjs(msg.created_at).format('h:mm A')}
                                                        </Typography>
                                                        {isMine && <StatusIcon status={status} />}
                                                    </Box>
                                                </Paper>
                                            </Box>
                                        </Box>
                                    );
                                })}
                            </Box>
                        ))}
                        <div ref={bottomRef} />
                    </Box>

                    {/* Input */}
                    <Box sx={{ p: 1.5, bgcolor: 'background.paper', borderTop: '1px solid', borderColor: 'divider' }}>
                        <TextField
                            fullWidth
                            multiline
                            maxRows={4}
                            size="small"
                            placeholder="Type a message… (Enter to send)"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            disabled={sending}
                            inputRef={inputRef}
                            slotProps={{
                                input: {
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <IconButton
                                                color="primary"
                                                size="small"
                                                onClick={sendMessage}
                                                disabled={!input.trim() || sending}
                                            >
                                                {sending
                                                    ? <CircularProgress size={16} color="inherit" />
                                                    : <SendIcon fontSize="small" />}
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                },
                            }}
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                        />
                    </Box>
                </Box>
            </Box>

            {/* New Chat Dialog */}
            <Dialog open={newOpen} onClose={() => setNewOpen(false)} maxWidth="xs" fullWidth>
                <DialogTitle>New Chat</DialogTitle>
                <DialogContent>
                    <Autocomplete
                        options={users}
                        getOptionLabel={(u) => u.name}
                        value={selected}
                        onChange={(_, v) => setSelected(v)}
                        renderInput={(params) => <TextField {...params} autoFocus label="Select a user" sx={{ mt: 1 }} />}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setNewOpen(false)}>Cancel</Button>
                    <Button variant="contained" disabled={!selected || opening} onClick={startChat}>
                        Open Chat
                    </Button>
                </DialogActions>
            </Dialog>
        </AppLayout>
    );
}
