export interface User {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    avatarUrl: string;
}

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

// Current logged in user
export const CURRENT_USER: User = {
    id: 'user-1',
    firstName: 'Alex',
    lastName: 'Rivera',
    email: 'alex@flexroute.com',
    avatarUrl: '',
};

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

// Real addresses from Cape Coral, FL with accurate coordinates
const REAL_LOCATIONS = [
    { address: '4820 Cape Coral Pkwy E, Cape Coral, FL 33904', lat: 26.5629, lon: -81.9273 },
    { address: '1231 Cape Coral Pkwy E, Cape Coral, FL 33904', lat: 26.5629, lon: -81.9495 },
    { address: '815 Cape Coral Pkwy E, Cape Coral, FL 33904', lat: 26.5629, lon: -81.9545 },
    { address: '1015 Cape Coral Pkwy E, Cape Coral, FL 33904', lat: 26.5629, lon: -81.9520 },
    { address: '2301 Del Prado Blvd S, Cape Coral, FL 33990', lat: 26.6018, lon: -81.9575 },
    { address: '1715 Cape Coral Pkwy W, Cape Coral, FL 33914', lat: 26.5629, lon: -81.9755 },
    { address: '1616 Cape Coral Pkwy W, Cape Coral, FL 33914', lat: 26.5629, lon: -81.9742 },
    { address: '1020 Santa Barbara Blvd, Cape Coral, FL 33991', lat: 26.5892, lon: -81.9878 },
    { address: '3108 Santa Barbara Blvd, Cape Coral, FL 33914', lat: 26.6234, lon: -81.9878 },
    { address: '4401 SE 15th Ave, Cape Coral, FL 33904', lat: 26.5891, lon: -81.9384 },
    { address: '1217 SE 47th Ter, Cape Coral, FL 33904', lat: 26.5567, lon: -81.9445 },
    { address: '4706 SE 11th Pl, Cape Coral, FL 33904', lat: 26.5923, lon: -81.9318 },
    { address: '1325 SE 47th St, Cape Coral, FL 33904', lat: 26.5556, lon: -81.9456 },
    { address: '1751 NE Pine Island Rd, Cape Coral, FL 33909', lat: 26.6456, lon: -81.9575 },
    { address: '1502 NE Pine Island Rd, Cape Coral, FL 33909', lat: 26.6423, lon: -81.9575 },
    { address: '2409 Santa Barbara Blvd, Cape Coral, FL 33914', lat: 26.6134, lon: -81.9878 },
    { address: '1631 Del Prado Blvd S, Cape Coral, FL 33990', lat: 26.6118, lon: -81.9575 },
    { address: '1518 Del Prado Blvd S, Cape Coral, FL 33990', lat: 26.6134, lon: -81.9575 },
    { address: '205 Del Prado Blvd N, Cape Coral, FL 33909', lat: 26.6334, lon: -81.9575 },
    { address: '1411 NE 10th Ter, Cape Coral, FL 33909', lat: 26.6389, lon: -81.9456 },
    { address: '523 SW 22nd St, Cape Coral, FL 33991', lat: 26.6012, lon: -81.9745 },
    { address: '1827 SE 10th Ln, Cape Coral, FL 33990', lat: 26.6078, lon: -81.9423 },
    { address: '2614 SW 13th Ave, Cape Coral, FL 33914', lat: 26.5923, lon: -81.9689 },
    { address: '4138 NW 33rd Ln, Cape Coral, FL 33993', lat: 26.6645, lon: -82.0012 },
    { address: '1128 SE 8th Ter, Cape Coral, FL 33990', lat: 26.6112, lon: -81.9489 },
    { address: '3421 SW 17th Pl, Cape Coral, FL 33914', lat: 26.5845, lon: -81.9723 },
    { address: '916 SW 39th St, Cape Coral, FL 33914', lat: 26.5723, lon: -81.9689 },
    { address: '2217 NE 5th Pl, Cape Coral, FL 33909', lat: 26.6512, lon: -81.9512 },
    { address: '1433 SE 21st Ave, Cape Coral, FL 33990', lat: 26.6012, lon: -81.9389 },
    { address: '823 NW 38th Pl, Cape Coral, FL 33993', lat: 26.6712, lon: -81.9878 },
    { address: '2015 SE 28th St, Cape Coral, FL 33904', lat: 26.5789, lon: -81.9412 },
    { address: '4514 SW 9th Ave, Cape Coral, FL 33914', lat: 26.5678, lon: -81.9645 },
    { address: '1128 NE 40th Ter, Cape Coral, FL 33909', lat: 26.6823, lon: -81.9456 },
    { address: '3012 SE 18th Ave, Cape Coral, FL 33904', lat: 26.5878, lon: -81.9356 },
    { address: '621 SW 52nd Ter, Cape Coral, FL 33914', lat: 26.5512, lon: -81.9712 },
    { address: '2833 NW 3rd St, Cape Coral, FL 33993', lat: 26.6589, lon: -81.9812 },
    { address: '1724 SE 46th Ln, Cape Coral, FL 33904', lat: 26.5589, lon: -81.9378 },
    { address: '4125 SW 20th Ave, Cape Coral, FL 33914', lat: 26.5912, lon: -81.9756 },
    { address: '908 NE 6th Ave, Cape Coral, FL 33909', lat: 26.6378, lon: -81.9523 },
    { address: '2311 SW 43rd Ter, Cape Coral, FL 33914', lat: 26.5689, lon: -81.9745 },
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

    // Create 40 customers with accurate locations
    for (let i = 0; i < 40; i++) {
        const id = `c${i + 1}`;
        const location = REAL_LOCATIONS[i % REAL_LOCATIONS.length];

        customers.push({
            id,
            name: CUSTOMER_NAMES[i % CUSTOMER_NAMES.length],
            address: location.address,
            latitude: location.lat,
            longitude: location.lon,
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
