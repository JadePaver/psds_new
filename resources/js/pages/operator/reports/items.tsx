import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Item, type Office } from '@/types';
import { Head, router } from '@inertiajs/react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Operator Dashboard', href: '/operator/dashboard' },
    { title: 'Reports', href: '/operator/reports' },
    { title: 'Items Report', href: '/operator/reports/items' },
];

interface Props {
    items: Item[];
    year: number;
    office_id: number | null;
    offices: Office[];
    years: number[];
}

function navigate(year: number, officeId: number | null) {
    const params: Record<string, string> = { year: String(year) };
    if (officeId) { params.office_id = String(officeId); }
    router.get('/operator/reports/items', params, { preserveState: true });
}

export default function ItemsReport({ items, year, office_id, offices, years }: Props) {
    const [selectedYear, setSelectedYear]     = useState<number>(year);
    const [selectedOffice, setSelectedOffice] = useState<number | ''>(office_id ?? '');

    function handleYearChange(value: number) {
        setSelectedYear(value);
        navigate(value, selectedOffice || null);
    }

    function handleOfficeChange(value: number | '') {
        setSelectedOffice(value);
        navigate(selectedYear, value || null);
    }

    const selectedOfficeName = offices.find(o => o.id === selectedOffice)?.name;
    const totalQty           = items.reduce((s, i) => s + i.quantity, 0);
    const totalDelivered     = items.reduce((s, i) => s + i.quantity_delivered, 0);
    const totalDistributed   = items.reduce((s, i) => s + i.quantity_distributed, 0);
    const totalRequested     = items.reduce((s, i) => s + i.quantity_requested, 0);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Items Report" />

            {/* Screen header */}
            <Box className="no-print" sx={{ mb: 3, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
                <Box>
                    <Typography variant="h5" sx={{ fontWeight: 700 }}>Items Report</Typography>
                    <Typography variant="body2" color="text.secondary">
                        Inventory summary filtered by year and department.
                    </Typography>
                </Box>
                <Button variant="outlined" onClick={() => window.print()}>
                    Print Report
                </Button>
            </Box>

            {/* Filters */}
            <Card className="no-print" sx={{ mb: 3 }}>
                <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                    <FormControl size="small" sx={{ minWidth: 120 }}>
                        <InputLabel>Year</InputLabel>
                        <Select
                            value={selectedYear}
                            label="Year"
                            onChange={(e) => handleYearChange(e.target.value as number)}
                        >
                            {years.map((y) => (
                                <MenuItem key={y} value={y}>{y}</MenuItem>
                            ))}
                            {!years.includes(selectedYear) && (
                                <MenuItem value={selectedYear}>{selectedYear}</MenuItem>
                            )}
                        </Select>
                    </FormControl>

                    <FormControl size="small" sx={{ minWidth: 220 }}>
                        <InputLabel>Department (optional)</InputLabel>
                        <Select
                            value={selectedOffice}
                            label="Department (optional)"
                            onChange={(e) => handleOfficeChange(e.target.value as number | '')}
                        >
                            <MenuItem value=""><em>All departments</em></MenuItem>
                            {offices.map((o) => (
                                <MenuItem key={o.id} value={o.id}>{o.name} ({o.code})</MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <Typography variant="caption" color="text.secondary">
                        {items.length} item{items.length !== 1 ? 's' : ''}
                    </Typography>
                </CardContent>
            </Card>

            {/* Print header */}
            <Box className="print-only" sx={{ mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>Items Report</Typography>
                <Typography variant="body2">
                    Year: <strong>{year}</strong>
                    {selectedOfficeName && <> &nbsp;·&nbsp; Department: <strong>{selectedOfficeName}</strong></>}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    Generated: {new Date().toLocaleString()}
                </Typography>
                <Divider sx={{ mt: 1, mb: 2 }} />
            </Box>

            {/* Table */}
            <Card>
                <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
                    {items.length === 0 ? (
                        <Box sx={{ py: 6, textAlign: 'center' }}>
                            <Typography color="text.secondary" variant="body1">
                                No items found for {year}{selectedOfficeName ? ` in ${selectedOfficeName}` : ''}.
                            </Typography>
                            <Typography color="text.secondary" variant="body2">
                                Try selecting a different year{selectedOffice ? ' or clear the department filter' : ''}.
                            </Typography>
                        </Box>
                    ) : (
                        <TableContainer>
                            <Table size="small">
                                <TableHead>
                                    <TableRow sx={{ bgcolor: 'action.hover' }}>
                                        <TableCell sx={{ fontWeight: 700 }}>#</TableCell>
                                        <TableCell sx={{ fontWeight: 700 }}>Item Name</TableCell>
                                        <TableCell sx={{ fontWeight: 700 }}>Department</TableCell>
                                        <TableCell sx={{ fontWeight: 700 }} align="center">Total Qty</TableCell>
                                        <TableCell sx={{ fontWeight: 700 }} align="center">Delivered</TableCell>
                                        <TableCell sx={{ fontWeight: 700 }} align="center">Distributed</TableCell>
                                        <TableCell sx={{ fontWeight: 700 }} align="center">Requested</TableCell>
                                        <TableCell sx={{ fontWeight: 700 }} align="center">Available</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {items.map((item, i) => {
                                        const available = item.quantity - item.quantity_distributed;
                                        return (
                                            <TableRow key={item.id} hover>
                                                <TableCell>
                                                    <Typography variant="caption" color="text.secondary">{i + 1}</Typography>
                                                </TableCell>
                                                <TableCell>
                                                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{item.name}</Typography>
                                                    {item.description && (
                                                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                                                            {item.description}
                                                        </Typography>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    {item.office ? (
                                                        <Tooltip title={item.office.name} arrow>
                                                            <Chip
                                                                label={item.office.code}
                                                                size="small"
                                                                color="primary"
                                                                variant="outlined"
                                                                sx={{ height: 20, fontSize: 11, fontWeight: 700, cursor: 'default' }}
                                                            />
                                                        </Tooltip>
                                                    ) : '—'}
                                                </TableCell>
                                                <TableCell align="center">
                                                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{item.quantity}</Typography>
                                                </TableCell>
                                                <TableCell align="center">
                                                    <Typography variant="body2">{item.quantity_delivered}</Typography>
                                                </TableCell>
                                                <TableCell align="center">
                                                    <Typography variant="body2">{item.quantity_distributed}</Typography>
                                                </TableCell>
                                                <TableCell align="center">
                                                    <Typography variant="body2">{item.quantity_requested}</Typography>
                                                </TableCell>
                                                <TableCell align="center">
                                                    <Typography
                                                        variant="body2"
                                                        sx={{ fontWeight: 700, color: available > 0 ? 'success.main' : 'error.main' }}
                                                    >
                                                        {available}
                                                    </Typography>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}

                                    {/* Totals row */}
                                    <TableRow sx={{ bgcolor: 'action.hover' }}>
                                        <TableCell colSpan={3}>
                                            <Typography variant="body2" sx={{ fontWeight: 700 }}>Total</Typography>
                                        </TableCell>
                                        <TableCell align="center"><Typography variant="body2" sx={{ fontWeight: 700 }}>{totalQty}</Typography></TableCell>
                                        <TableCell align="center"><Typography variant="body2" sx={{ fontWeight: 700 }}>{totalDelivered}</Typography></TableCell>
                                        <TableCell align="center"><Typography variant="body2" sx={{ fontWeight: 700 }}>{totalDistributed}</Typography></TableCell>
                                        <TableCell align="center"><Typography variant="body2" sx={{ fontWeight: 700 }}>{totalRequested}</Typography></TableCell>
                                        <TableCell align="center">
                                            <Typography variant="body2" sx={{ fontWeight: 700, color: (totalQty - totalDistributed) > 0 ? 'success.main' : 'error.main' }}>
                                                {totalQty - totalDistributed}
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}
                </CardContent>
            </Card>

            <style>{`
                .print-only { display: none; }

                @media print {
                    @page { size: landscape; margin: 1cm; }

                    /* Hide chrome */
                    .no-print,
                    header,
                    .MuiAppBar-root,
                    .MuiDrawer-root { display: none !important; }

                    /* Full-width content — remove sidebar offset and AppBar margin */
                    main {
                        margin-top: 0 !important;
                        margin-left: 0 !important;
                        width: 100% !important;
                        max-width: 100% !important;
                        padding: 0 !important;
                        overflow: visible !important;
                    }

                    /* Show print header */
                    .print-only { display: block !important; }

                    /* Table fills the page */
                    .MuiCard-root { box-shadow: none !important; border: none !important; }
                    .MuiTableContainer-root { overflow: visible !important; }
                    table { width: 100% !important; table-layout: auto !important; }
                    td, th { font-size: 11px !important; padding: 4px 6px !important; white-space: normal !important; }
                }
            `}</style>
        </AppLayout>
    );
}
