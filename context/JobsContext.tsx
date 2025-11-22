import { Customer, Job, MOCK_CUSTOMERS, MOCK_JOBS } from '@/constants/MockData';
import React, { createContext, useContext, useState, ReactNode } from 'react';

interface JobsContextType {
    jobs: Job[];
    updateJobStatus: (jobId: string, status: Job['status']) => void;
    getJobsByDate: (date: string) => Job[];
    getJobsByCustomerId: (customerId: string) => Job[];
    setOptimizedRoute: (date: string, jobIds: string[]) => void;
    isRouteOptimized: (date: string) => boolean;
    clearOptimizedRoute: (date: string) => void;
    // Navigation state for cross-tab job selection
    navigateToJobId: string | null;
    setNavigateToJobId: (jobId: string | null) => void;
    // Customer state
    customers: Customer[];
    updateCustomer: (customerId: string, updates: Partial<Customer>) => void;
    addCustomer: (customer: Customer) => void;
    getCustomerById: (customerId: string) => Customer | undefined;
}

const JobsContext = createContext<JobsContextType | undefined>(undefined);

export function JobsProvider({ children }: { children: ReactNode }) {
    const [jobs, setJobs] = useState<Job[]>(MOCK_JOBS);
    const [optimizedRoutes, setOptimizedRoutes] = useState<Record<string, string[]>>({});
    const [navigateToJobId, setNavigateToJobId] = useState<string | null>(null);
    const [customers, setCustomers] = useState<Customer[]>(MOCK_CUSTOMERS);

    const updateCustomer = (customerId: string, updates: Partial<Customer>) => {
        setCustomers(prevCustomers =>
            prevCustomers.map(customer =>
                customer.id === customerId ? { ...customer, ...updates } : customer
            )
        );
    };

    const addCustomer = (customer: Customer) => {
        setCustomers(prev => [customer, ...prev]);
    };

    const getCustomerById = (customerId: string) => {
        return customers.find(c => c.id === customerId);
    };

    const updateJobStatus = (jobId: string, status: Job['status']) => {
        setJobs(prevJobs =>
            prevJobs.map(job =>
                job.id === jobId ? { ...job, status } : job
            )
        );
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

    return (
        <JobsContext.Provider value={{
            jobs,
            updateJobStatus,
            getJobsByDate,
            getJobsByCustomerId,
            setOptimizedRoute,
            isRouteOptimized,
            clearOptimizedRoute,
            navigateToJobId,
            setNavigateToJobId,
            customers,
            updateCustomer,
            addCustomer,
            getCustomerById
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
