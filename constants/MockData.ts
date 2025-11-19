export interface Customer {
    id: string;
    name: string;
    address: string;
    latitude: number;
    longitude: number;
    serviceType: 'Pool' | 'Lawn' | 'HVAC';
    status: 'Active' | 'Pending' | 'Issue';
    lastServiceDate: string;
    nextServiceDate: string;
    notes: string;
    avatarUrl: string;
}

export interface Job {
    id: string;
    customerId: string;
    date: string;
    time: string;
    status: 'Scheduled' | 'Completed' | 'In Progress' | 'Rescheduled' | 'Cancelled';
    weatherImpact: 'None' | 'Low' | 'High';
    weatherNote?: string;
    predictedDuration: string;
}

export interface WeatherForecast {
    date: string;
    temp: number;
    condition: 'Sunny' | 'Cloudy' | 'Rain' | 'Storm';
    precipitationChance: number;
    locationName?: string;
}

// Helper to generate mock data
const generateMockData = () => {
    const customers: Customer[] = [];
    const jobs: Job[] = [];
    const baseLat = 26.6100; // Slightly more central/north
    const baseLon = -81.9700; // Slightly more west to avoid river

    for (let i = 0; i < 20; i++) {
        const id = `c${i + 1}`;
        // Tighter spread to stay on land (approx 3-4km radius)
        const latOffset = (Math.random() - 0.5) * 0.04;
        const lonOffset = (Math.random() - 0.5) * 0.04;

        customers.push({
            id,
            name: `Customer ${i + 1}`,
            address: `${100 + i} Palm Blvd`,
            latitude: baseLat + latOffset,
            longitude: baseLon + lonOffset,
            serviceType: i % 3 === 0 ? 'Pool' : i % 3 === 1 ? 'Lawn' : 'HVAC',
            status: Math.random() > 0.8 ? 'Issue' : 'Active',
            lastServiceDate: '2023-10-15',
            nextServiceDate: '2023-10-22',
            notes: 'Gate code: 1234',
            avatarUrl: `https://i.pravatar.cc/150?u=${id}`,
        });

        // Random status distribution
        let status: Job['status'] = 'Scheduled';
        const rand = Math.random();
        if (rand < 0.3) status = 'Completed';
        else if (rand < 0.5) status = 'In Progress';

        jobs.push({
            id: `j${i + 1}`,
            customerId: id,
            date: '2023-10-22', // All on same day for route
            time: `${Math.floor(8 + i * 0.5)}:${i % 2 === 0 ? '00' : '30'} ${8 + i * 0.5 < 12 ? 'AM' : 'PM'}`,
            status: status,
            weatherImpact: Math.random() > 0.7 ? 'High' : 'None',
            weatherNote: Math.random() > 0.7 ? 'Rain expected' : undefined,
            predictedDuration: '30m',
        });
    }
    return { customers, jobs };
};

const { customers: generatedCustomers, jobs: generatedJobs } = generateMockData();

export const MOCK_CUSTOMERS: Customer[] = generatedCustomers;
export const MOCK_JOBS: Job[] = generatedJobs;

export const MOCK_WEATHER: WeatherForecast[] = [
    { date: 'Today', temp: 72, condition: 'Rain', precipitationChance: 80, locationName: 'Cape Coral' },
    { date: 'Tomorrow', temp: 68, condition: 'Cloudy', precipitationChance: 20, locationName: 'Cape Coral' },
    { date: 'Wed', temp: 75, condition: 'Sunny', precipitationChance: 0, locationName: 'Cape Coral' },
    { date: 'Thu', temp: 70, condition: 'Rain', precipitationChance: 60, locationName: 'Cape Coral' },
    { date: 'Fri', temp: 74, condition: 'Sunny', precipitationChance: 10, locationName: 'Cape Coral' },
];
