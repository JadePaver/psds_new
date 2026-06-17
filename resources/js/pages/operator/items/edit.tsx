import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Item, type Office } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import CircularProgress from '@mui/material/CircularProgress';
import Grid from '@mui/material/Grid';
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { FormEventHandler } from 'react';

interface ItemForm {
    name: string;
    description: string;
    year: string;
    office_id: string;
    quantity: string;
    quantity_delivered: string;
    quantity_requested: string;
    quantity_distributed: string;
    [key: string]: string;
}

export default function EditItem({ item, offices }: { item: Item; offices: Office[] }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Operator Dashboard', href: '/operator/dashboard' },
        { title: 'Manage Items', href: '/operator/items' },
        { title: item.name, href: `/operator/items/${item.id}` },
        { title: 'Edit', href: `/operator/items/${item.id}/edit` },
    ];

    const { data, setData, put, processing, errors } = useForm<ItemForm>({
        name: item.name,
        description: item.description ?? '',
        year: String(item.year),
        office_id: String(item.office_id),
        quantity: String(item.quantity),
        quantity_delivered: String(item.quantity_delivered),
        quantity_requested: String(item.quantity_requested),
        quantity_distributed: String(item.quantity_distributed),
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        put(`/operator/items/${item.id}`);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit ${item.name}`} />
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 3 }}>Edit Item</Typography>
            <Card sx={{ maxWidth: 700 }}>
                <CardHeader title="Item Details" />
                <CardContent>
                    <Box component="form" onSubmit={submit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                        <TextField fullWidth label="Item Name" value={data.name} onChange={(e) => setData('name', e.target.value)}
                            disabled={processing} error={!!errors.name} helperText={errors.name} />

                        <TextField fullWidth multiline minRows={3} label="Description (optional)" value={data.description}
                            onChange={(e) => setData('description', e.target.value)} disabled={processing}
                            error={!!errors.description} helperText={errors.description} />

                        <Grid container spacing={2}>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField fullWidth type="number" label="Year" slotProps={{ htmlInput: { min: 2000, max: 2100 } }}
                                    value={data.year} onChange={(e) => setData('year', e.target.value)}
                                    disabled={processing} error={!!errors.year} helperText={errors.year} />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <Autocomplete
                                    options={offices}
                                    getOptionLabel={(o) => `${o.name} (${o.code})`}
                                    value={offices.find((o) => String(o.id) === data.office_id) ?? null}
                                    onChange={(_, newValue) => setData('office_id', newValue ? String(newValue.id) : '')}
                                    disabled={processing}
                                    renderInput={(params) => (
                                        <TextField {...params} fullWidth label="Assigned Office"
                                            error={!!errors.office_id} helperText={errors.office_id} />
                                    )}
                                />
                            </Grid>
                        </Grid>

                        <Grid container spacing={2}>
                            {[
                                { key: 'quantity', label: 'Quantity' },
                                { key: 'quantity_delivered', label: 'Qty Delivered' },
                                { key: 'quantity_requested', label: 'Qty Requested' },
                                { key: 'quantity_distributed', label: 'Qty Distributed' },
                            ].map(({ key, label }) => (
                                <Grid key={key} size={{ xs: 12, sm: 6 }}>
                                    <TextField fullWidth type="number" label={label} slotProps={{ htmlInput: { min: 0 } }}
                                        value={data[key]} onChange={(e) => setData(key as keyof typeof data, e.target.value)}
                                        disabled={processing} error={!!errors[key]} helperText={errors[key]} />
                                </Grid>
                            ))}
                        </Grid>

                        <Box sx={{ display: 'flex', gap: 1.5, pt: 1 }}>
                            <Button type="submit" variant="contained" disabled={processing}
                                startIcon={processing ? <CircularProgress size={16} color="inherit" /> : null}>
                                Save Changes
                            </Button>
                            <Button type="button" variant="outlined" onClick={() => history.back()}>Cancel</Button>
                        </Box>
                    </Box>
                </CardContent>
            </Card>
        </AppLayout>
    );
}
