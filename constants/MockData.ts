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

// Real addresses from Cape Coral, FL
const REAL_ADDRESSES = [
    '4820 Cape Coral Pkwy E',
    '1231 Cape Coral Pkwy E',
    '815 Cape Coral Pkwy E',
    '1015 Cape Coral Pkwy E',
    '2301 Del Prado Blvd S',
    '1715 Cape Coral Pkwy W',
    '1616 Cape Coral Pkwy W',
    '1020 Santa Barbara Blvd',
    '3108 Santa Barbara Blvd',
    '4401 SE 15th Ave',
    '1217 SE 47th Ter',
    '4706 SE 11th Pl',
    '1325 SE 47th St',
    '1751 NE Pine Island Rd',
    '1502 NE Pine Island Rd',
    '2409 Santa Barbara Blvd',
    '1631 Del Prado Blvd S',
    '1518 Del Prado Blvd S',
    '205 Del Prado Blvd N',
    '1411 NE 10th Ter'
];

// Customer names for realistic data
const CUSTOMER_NAMES = [
    'James Wilson', 'Maria Garcia', 'Robert Johnson', 'Patricia Brown', 'Michael Davis',
    'Jennifer Martinez', 'William Anderson', 'Linda Taylor', 'David Thomas', 'Elizabeth Jackson',
    'Richard White', 'Barbara Harris', 'Joseph Martin', 'Susan Thompson', 'Charles Robinson',
    'Jessica Clark', 'Thomas Lewis', 'Sarah Walker', 'Christopher Hall', 'Karen Allen',
    'Daniel Young', 'Nancy King', 'Matthew Wright', 'Betty Scott', 'Anthony Green',
    'Margaret Adams', 'Mark Baker', 'Sandra Nelson', 'Donald Hill', 'Ashley Moore',
    'Steven Perez', 'Kimberly Campbell', 'Paul Mitchell', 'Emily Roberts', 'Andrew Turner',
    'Donna Phillips', 'Joshua Evans', 'Michelle Edwards', 'Kenneth Collins', 'Carol Stewart'
];

// Helper to generate mock data
const generateMockData = () => {
    const customers: Customer[] = [];
    const jobs: Job[] = [];
    const baseLat = 26.6100;
    const baseLon = -81.9700;

    // Create 40 customers
    for (let i = 0; i < 40; i++) {
        const id = `c${i + 1}`;
        const latOffset = (Math.random() - 0.5) * 0.06;
        const lonOffset = (Math.random() - 0.5) * 0.06;

        customers.push({
            id,
            name: CUSTOMER_NAMES[i % CUSTOMER_NAMES.length],
            address: REAL_ADDRESSES[i % REAL_ADDRESSES.length],
            latitude: baseLat + latOffset,
            longitude: baseLon + lonOffset,
            serviceType: i % 3 === 0 ? 'Pool' : i % 3 === 1 ? 'Lawn' : 'HVAC',
            status: Math.random() > 0.85 ? 'Issue' : Math.random() > 0.9 ? 'Pending' : 'Active',
            lastServiceDate: '2023-10-15',
            nextServiceDate: '2023-10-22',
            notes: Math.random() > 0.5 ? `Gate code: ${Math.floor(1000 + Math.random() * 9000)}` : '',
            avatarUrl: `https://i.pravatar.cc/150?u=${id}`,
        });
    }

    // Generate jobs for the next 14 days
    const today = new Date();
    let jobId = 1;

    for (let dayOffset = 0; dayOffset < 14; dayOffset++) {
        const date = new Date(today);
        date.setDate(date.getDate() + dayOffset);
        const dateString = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

        // 15-25 jobs per day
        const jobsPerDay = 15 + Math.floor(Math.random() * 11);

        // Generate time slots (7 AM to 5 PM)
        const timeSlots: string[] = [];
        for (let hour = 7; hour <= 17; hour++) {
            timeSlots.push(`${hour > 12 ? hour - 12 : hour}:00 ${hour >= 12 ? 'PM' : 'AM'}`);
            timeSlots.push(`${hour > 12 ? hour - 12 : hour}:30 ${hour >= 12 ? 'PM' : 'AM'}`);
        }

        // Shuffle and pick customers for today
        const shuffledCustomers = [...customers].sort(() => Math.random() - 0.5);
        const todaysCustomers = shuffledCustomers.slice(0, jobsPerDay);

        todaysCustomers.forEach((customer, index) => {
            // Determine status based on day
            let status: Job['status'] = 'Scheduled';
            if (dayOffset < 0) {
                status = 'Completed';
            } else if (dayOffset === 0) {
                const rand = Math.random();
                if (rand < 0.3) status = 'Completed';
                else if (rand < 0.45) status = 'In Progress';
            }

            // Weather impact more likely on certain days
            const weatherRand = Math.random();
            let weatherImpact: Job['weatherImpact'] = 'None';
            let weatherNote: string | undefined;

            if (weatherRand > 0.85) {
                weatherImpact = 'High';
                weatherNote = 'Thunderstorms expected - consider rescheduling';
            } else if (weatherRand > 0.7) {
                weatherImpact = 'Low';
                weatherNote = 'Light rain possible';
            }

            // Duration based on service type
            const durations = ['30m', '45m', '1h', '1h 30m'];
            const durationIndex = customer.serviceType === 'HVAC' ? 2 + Math.floor(Math.random() * 2) : Math.floor(Math.random() * 3);

            jobs.push({
                id: `j${jobId++}`,
                customerId: customer.id,
                date: dateString,
                time: timeSlots[index % timeSlots.length],
                status,
                weatherImpact,
                weatherNote,
                predictedDuration: durations[durationIndex],
            });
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
