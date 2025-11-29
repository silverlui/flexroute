import { Customer, Job, generateMockData } from '@/constants/MockData';
import { supabase } from '@/lib/supabase';
import React, { ReactNode, createContext, useContext, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { useAuth } from './AuthContext';

interface JobsContextType {
    jobs: Job[];
    updateJobStatus: (jobId: string, status: Job['status']) => void;
    getJobsByDate: (date: string) => Job[];
    getJobsByCustomerId: (customerId: string) => Job[];
    setOptimizedRoute: (date: string, jobIds: string[]) => void;
    isRouteOptimized: (date: string) => boolean;
    clearOptimizedRoute: (date: string) => void;
    addJob: (job: Job) => Promise<Job | null>;
    importMockData: () => void;
    clearAllData: () => void;
    // Navigation state for cross-tab job selection
    navigateToJobId: string | null;
    setNavigateToJobId: (jobId: string | null) => void;
    // Customer state
    customers: Customer[];
    updateCustomer: (customerId: string, updates: Partial<Customer>) => void;
    addCustomer: (customer: Customer) => Promise<Customer | null>;
    getCustomerById: (customerId: string) => Customer | undefined;
    loading: boolean;
}

const JobsContext = createContext<JobsContextType | undefined>(undefined);

export function JobsProvider({ children }: { children: ReactNode }) {
    const { user } = useAuth();
    const [jobs, setJobs] = useState<Job[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [optimizedRoutes, setOptimizedRoutes] = useState<Record<string, string[]>>({});
    const [navigateToJobId, setNavigateToJobId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    // Fetch data from Supabase when user changes
    useEffect(() => {
        if (user) {
            fetchData();
        } else {
            setJobs([]);
            setCustomers([]);
            setLoading(false);
        }
    }, [user]);

    const fetchData = async () => {
        if (!user) return;
        setLoading(true);
        try {
            // Fetch customers
            const { data: customersData, error: customersError } = await supabase
                .from('customers')
                .select('*')
                .eq('user_id', user.id);

            if (customersError) throw customersError;

            // Fetch jobs
            const { data: jobsData, error: jobsError } = await supabase
                .from('jobs')
                .select('*')
                .eq('user_id', user.id);

            if (jobsError) throw jobsError;

            // Map DB customers to local type
            const mappedCustomers: Customer[] = (customersData || []).map(c => ({
                id: c.id,
                name: c.name,
                address: c.address,
                latitude: c.latitude,
                longitude: c.longitude,
                serviceType: c.service_type,
                status: c.status,
                lastServiceDate: c.last_service_date ? new Date(c.last_service_date).toISOString().split('T')[0] : 'N/A',
                nextServiceDate: c.next_service_date ? new Date(c.next_service_date).toISOString().split('T')[0] : '',
                notes: c.notes || '',
                avatarUrl: c.avatar_url || `https://i.pravatar.cc/150?u=${c.id}`,
            }));

            // Map DB jobs to local type
            const mappedJobs: Job[] = (jobsData || []).map(j => ({
                id: j.id,
                customerId: j.customer_id,
                date: new Date(j.date).toISOString().split('T')[0],
                time: j.time,
                status: j.status,
                weatherImpact: j.weather_impact,
                weatherNote: j.weather_note || undefined,
                predictedDuration: j.predicted_duration || '1h',
            }));

            setCustomers(mappedCustomers);
            setJobs(mappedJobs);
        } catch (error) {
            console.error('Error fetching data:', error);
            Alert.alert('Error', 'Failed to load data from database');
        } finally {
            setLoading(false);
        }
    };

    const updateCustomer = async (customerId: string, updates: Partial<Customer>) => {
        if (!user) return;

        try {
            // Optimistic update
            setCustomers(prevCustomers =>
                prevCustomers.map(customer =>
                    customer.id === customerId ? { ...customer, ...updates } : customer
                )
            );

            // Prepare DB updates
            const dbUpdates: any = {};
            if (updates.name) dbUpdates.name = updates.name;
            if (updates.address) dbUpdates.address = updates.address;
            if (updates.latitude) dbUpdates.latitude = updates.latitude;
            if (updates.longitude) dbUpdates.longitude = updates.longitude;
            if (updates.serviceType) dbUpdates.service_type = updates.serviceType;
            if (updates.status) dbUpdates.status = updates.status;
            if (updates.notes) dbUpdates.notes = updates.notes;
            if (updates.nextServiceDate !== undefined) {
                dbUpdates.next_service_date = updates.nextServiceDate || null;
            }

            const { error } = await supabase
                .from('customers')
                .update(dbUpdates)
                .eq('id', customerId)
                .eq('user_id', user.id);

            if (error) throw error;
        } catch (error) {
            console.error('Error updating customer:', error);
            Alert.alert('Error', 'Failed to update customer');
            // Revert optimistic update? (omitted for simplicity)
            fetchData();
        }
    };

    const addCustomer = async (customer: Customer): Promise<Customer | null> => {
        if (!user) return null;

        try {
            // Insert into DB
            const { data, error } = await supabase
                .from('customers')
                .insert({
                    user_id: user.id,
                    name: customer.name,
                    address: customer.address,
                    latitude: customer.latitude,
                    longitude: customer.longitude,
                    service_type: customer.serviceType,
                    status: customer.status,
                    notes: customer.notes,
                    next_service_date: customer.nextServiceDate || null,
                    avatar_url: customer.avatarUrl
                })
                .select()
                .single();

            if (error) throw error;

            if (data) {
                const newCustomer: Customer = {
                    id: data.id,
                    name: data.name,
                    address: data.address,
                    latitude: data.latitude,
                    longitude: data.longitude,
                    serviceType: data.service_type,
                    status: data.status,
                    lastServiceDate: data.last_service_date ? new Date(data.last_service_date).toISOString().split('T')[0] : 'N/A',
                    nextServiceDate: data.next_service_date ? new Date(data.next_service_date).toISOString().split('T')[0] : '',
                    notes: data.notes || '',
                    avatarUrl: data.avatar_url || '',
                };
                setCustomers(prev => [newCustomer, ...prev]);
                return newCustomer;
            }
        } catch (error) {
            console.error('Error adding customer:', error);
            Alert.alert('Error', 'Failed to add customer');
        }
        return null;
    };

    const getCustomerById = (customerId: string) => {
        return customers.find(c => c.id === customerId);
    };

    const addJob = async (job: Job): Promise<Job | null> => {
        if (!user) return null;

        try {
            const { data, error } = await supabase
                .from('jobs')
                .insert({
                    user_id: user.id,
                    customer_id: job.customerId,
                    date: job.date || null, // Supabase handles string to timestamp
                    time: job.time,
                    status: job.status,
                    weather_impact: job.weatherImpact,
                    weather_note: job.weatherNote,
                    predicted_duration: job.predictedDuration
                })
                .select()
                .single();

            if (error) throw error;

            if (data) {
                const newJob: Job = {
                    id: data.id,
                    customerId: data.customer_id,
                    date: new Date(data.date).toISOString().split('T')[0],
                    time: data.time,
                    status: data.status,
                    weatherImpact: data.weather_impact,
                    weatherNote: data.weather_note || undefined,
                    predictedDuration: data.predicted_duration || '1h',
                };
                setJobs(prev => [newJob, ...prev]);
                return newJob;
            }
        } catch (error) {
            console.error('Error adding job:', error);
            Alert.alert('Error', 'Failed to add job');
        }
        return null;
    };

    const updateJobStatus = async (jobId: string, status: Job['status']) => {
        if (!user) return;

        try {
            // Optimistic update
            setJobs(prevJobs =>
                prevJobs.map(job =>
                    job.id === jobId ? { ...job, status } : job
                )
            );

            const { error } = await supabase
                .from('jobs')
                .update({ status })
                .eq('id', jobId)
                .eq('user_id', user.id);

            if (error) throw error;
        } catch (error) {
            console.error('Error updating job status:', error);
            Alert.alert('Error', 'Failed to update job status');
            fetchData();
        }
    };

    const getJobsByDate = (date: string) => {
        const dateJobs = jobs.filter(job => job.date === date);

        // If route is optimized, return in optimized order
        if (optimizedRoutes[date]) {
            const orderedJobs: Job[] = [];
            for (const jobId of optimizedRoutes[date]) {
                const job = dateJobs.find(j => j.id === jobId);
                if (job) orderedJobs.push(job);
            }
            // Add any jobs not in optimized list (new jobs)
            dateJobs.forEach(job => {
                if (!orderedJobs.find(j => j.id === job.id)) {
                    orderedJobs.push(job);
                }
            });
            return orderedJobs;
        }

        // Default: sort by time
        return dateJobs.sort((a, b) => {
            const timeA = new Date(`2000-01-01 ${a.time}`).getTime();
            const timeB = new Date(`2000-01-01 ${b.time}`).getTime();
            return timeA - timeB;
        });
    };

    const getJobsByCustomerId = (customerId: string) => {
        return jobs.filter(job => job.customerId === customerId)
            .sort((a, b) => {
                // Sort by date first, then by time
                if (a.date !== b.date) {
                    return new Date(b.date).getTime() - new Date(a.date).getTime();
                }
                const timeA = new Date(`2000-01-01 ${a.time}`).getTime();
                const timeB = new Date(`2000-01-01 ${b.time}`).getTime();
                return timeB - timeA;
            });
    };

    const setOptimizedRoute = (date: string, jobIds: string[]) => {
        setOptimizedRoutes(prev => ({
            ...prev,
            [date]: jobIds
        }));
    };

    const isRouteOptimized = (date: string) => {
        return !!optimizedRoutes[date];
    };

    const clearOptimizedRoute = (date: string) => {
        setOptimizedRoutes(prev => {
            const newRoutes = { ...prev };
            delete newRoutes[date];
            return newRoutes;
        });
    };

    const importMockData = async () => {
        if (!user) return;
        setLoading(true);
        try {
            const { customers: mockCustomers, jobs: mockJobs } = generateMockData();

            // Insert customers
            for (const customer of mockCustomers) {
                const { data: cData, error: cError } = await supabase
                    .from('customers')
                    .insert({
                        user_id: user.id,
                        name: customer.name,
                        address: customer.address,
                        latitude: customer.latitude,
                        longitude: customer.longitude,
                        service_type: customer.serviceType,
                        status: customer.status,
                        notes: customer.notes,
                        next_service_date: customer.nextServiceDate || null,
                        avatar_url: customer.avatarUrl
                    })
                    .select()
                    .single();

                if (cError) throw cError;

                // Insert jobs for this customer
                const customerJobs = mockJobs.filter(j => j.customerId === customer.id);
                for (const job of customerJobs) {
                    await supabase
                        .from('jobs')
                        .insert({
                            user_id: user.id,
                            customer_id: cData.id, // Use new DB ID
                            date: job.date,
                            time: job.time,
                            status: job.status,
                            weather_impact: job.weatherImpact,
                            weather_note: job.weatherNote,
                            predicted_duration: job.predictedDuration
                        });
                }
            }

            await fetchData();
            Alert.alert('Success', 'Mock data imported successfully');
        } catch (error) {
            console.error('Error importing mock data:', error);
            Alert.alert('Error', 'Failed to import mock data');
        } finally {
            setLoading(false);
        }
    };

    const clearAllData = async () => {
        if (!user) return;
        try {
            // Delete all jobs first (foreign key constraint)
            await supabase.from('jobs').delete().eq('user_id', user.id);
            // Delete all customers
            await supabase.from('customers').delete().eq('user_id', user.id);

            setJobs([]);
            setCustomers([]);
            setOptimizedRoutes({});
        } catch (error) {
            console.error('Error clearing data:', error);
            Alert.alert('Error', 'Failed to clear data');
        }
    };

    return (
        <JobsContext.Provider value={{
            jobs,
            addJob,
            updateJobStatus,
            getJobsByDate,
            getJobsByCustomerId,
            setOptimizedRoute,
            isRouteOptimized,
            clearOptimizedRoute,
            importMockData,
            clearAllData,
            navigateToJobId,
            setNavigateToJobId,
            customers,
            updateCustomer,
            addCustomer,
            getCustomerById,
            loading
        }}>
            {children}
        </JobsContext.Provider>
    );
}

export function useJobs() {
    const context = useContext(JobsContext);
    if (context === undefined) {
        throw new Error('useJobs must be used within a JobsProvider');
    }
    return context;
}
