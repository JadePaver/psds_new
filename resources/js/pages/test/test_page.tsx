import AppLayout from '@/layouts/app-layout';
import {
    type BreadcrumbItem,
    // type SharedData,
} from '@/types';
import {
    Head,
    // Link, 
    // useForm, 
    // usePage, 
    // router,
} from '@inertiajs/react';
import { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    // Button,
    Grid,
    TextField,
} from '@mui/material';
import axios from 'axios';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Profile settings',
        href: '/settings/profile',
    },
];

export default function TestPage({ message, timestamp, items, user_count }: {
    message: string;
    timestamp: string;
    items: Array<{ id: number; name: string }>;
    user_count: number;
}) {
    // const { auth } = usePage<SharedData>().props;
    const [value, setValue] = useState<string>('');
    const [departments, setDepartments] = useState<Array<{ id: number; name: string }>>([]);
    // const [loading, setLoading] = useState<boolean>(false);

    const fetchDepartments = async () => {
        // setLoading(true);
        try {
            const response = await axios.get(route('test.departments'));
            console.log("departments:", response);
            setDepartments(response.data.data);
        } catch (error) {
            console.error('Error fetching departments:', error);
        } finally {
            // setLoading(false);
        }
    };

    const searchDepartments = async (search: string) => {
        try {
            const response = await axios.get(
                route('test.departments.search'),
                {
                    params: {
                        query: search,
                    },
                }
            );

            setDepartments(response.data.data);
        } catch (error) {
            console.error('Error searching departments:', error);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            if (value.trim() === '') {
                fetchDepartments();
            } else {
                searchDepartments(value);
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [value]);
    return (
        <>
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Test settings" />
                <Box>
                    <Typography variant="h4">Test Page</Typography>
                    <Typography variant="body1">{message}</Typography>
                    <Typography variant="body2">Timestamp: {timestamp}</Typography>
                    <Typography variant="body2">User Count: {user_count}</Typography>

                    <Box sx={{ mt: 2 }}>
                        <Typography variant="h6">Items:</Typography>
                        {items.map((item) => (
                            <Typography key={item.id} variant="body2">
                                {item.id}: {item.name}
                            </Typography>
                        ))}
                    </Box>
                </Box>
                <Grid container spacing={2}>
                    <Grid size={12}>
                        <TextField
                            fullWidth
                            label="Search Department"
                            variant="outlined"
                            value={value}
                            onChange={(e) => setValue(e.target.value)}
                        />
                    </Grid>

                    <Grid size={12}>
                        <Typography variant="h6">
                            Departments:
                        </Typography>

                        {departments.map((department) => (
                            <Typography
                                key={department.id}
                                variant="body2"
                            >
                                {department.id}: {department.name}
                            </Typography>
                        ))}
                    </Grid>
                </Grid>
            </AppLayout>
        </>
    )
}