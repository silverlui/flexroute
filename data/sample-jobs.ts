import { Job } from "@/types/schedule";

// Get today's date for demo data
const today = new Date();
const tomorrow = new Date(today);
tomorrow.setDate(today.getDate() + 1);
const dayAfterTomorrow = new Date(today);
dayAfterTomorrow.setDate(today.getDate() + 2);

/**
 * Sample jobs data for demo purposes
 * Note: 'time' is the start time, 'duration' is in hours
 * These are displayed as intervals (e.g., "09:00 to 11:00") in the UI
 */
export const SAMPLE_JOBS: Job[] = [
  {
    id: 1,
    client: "John Smith",
    service: "Plumbing Repair",
    date: today,
    time: "09:00", // Start time
    duration: 2, // Duration in hours (displays as "09:00 to 11:00")
    status: "scheduled",
    address: "123 Main St",
  },
  {
    id: 2,
    client: "Sarah Johnson",
    service: "HVAC Maintenance",
    date: today,
    time: "11:00", // Displays as "11:00 to 12:30"
    duration: 1.5,
    status: "in-progress",
    address: "456 Oak Ave",
  },
  {
    id: 3,
    client: "Mike Wilson",
    service: "Electrical Work",
    date: today,
    time: "14:00", // Displays as "14:00 to 17:00"
    duration: 3,
    status: "scheduled",
    address: "789 Pine Rd",
  },
  {
    id: 4,
    client: "Emily Davis",
    service: "General Maintenance",
    date: tomorrow,
    time: "10:00", // Displays as "10:00 to 12:00"
    duration: 2,
    status: "scheduled",
    address: "321 Elm St",
  },
  {
    id: 5,
    client: "Robert Brown",
    service: "Kitchen Renovation",
    date: tomorrow,
    time: "13:00", // Displays as "13:00 to 17:00"
    duration: 4,
    status: "scheduled",
    address: "555 Maple Dr",
  },
  {
    id: 6,
    client: "Lisa Anderson",
    service: "Bathroom Repair",
    date: dayAfterTomorrow,
    time: "09:30", // Displays as "09:30 to 12:00"
    duration: 2.5,
    status: "scheduled",
    address: "777 Cedar Ln",
  },
  // Edge case: Very short job (30 minutes)
  {
    id: 7,
    client: "Tom Martinez",
    service: "Quick Inspection",
    date: today,
    time: "08:30", // Displays as "08:30 to 09:00"
    duration: 0.5,
    status: "completed",
    address: "999 Oak St",
  },
  // Edge case: Very long job (5 hours)
  {
    id: 8,
    client: "Jennifer White & Associates LLC",
    service: "Complete Home Renovation and Remodeling Project",
    date: today,
    time: "17:00", // Displays as "17:00 to 22:00" - starts after Mike Wilson
    duration: 4,
    status: "scheduled",
    address: "1234 Westminster Boulevard Apartment Complex Unit 5B",
  },
  // Edge case: Job with very long name and address
  {
    id: 9,
    client: "Dr. Christopher Alexander Montgomery III",
    service: "Emergency Plumbing System Overhaul and Water Damage Assessment",
    date: tomorrow,
    time: "08:00",
    duration: 2,
    status: "in-progress",
    address: "5678 North Metropolitan Business District Tower Suite 1234",
  },
  // Normal job
  {
    id: 10,
    client: "Maria Garcia",
    service: "Landscaping",
    date: tomorrow,
    time: "15:00",
    duration: 2,
    status: "scheduled",
    address: "432 Pine Ave",
  },
  // Edge case: Back-to-back jobs (ends at 17:00, next starts at 17:00)
  {
    id: 11,
    client: "Susan Taylor",
    service: "Carpet Cleaning",
    date: tomorrow,
    time: "17:00", // Right after Maria Garcia's job
    duration: 2,
    status: "scheduled",
    address: "246 Sunset Dr",
  },
  // Edge case: Early morning job
  {
    id: 12,
    client: "James Peterson",
    service: "Roof Inspection",
    date: dayAfterTomorrow,
    time: "06:00",
    duration: 1,
    status: "scheduled",
    address: "135 Hill St",
  },
  // Edge case: Late evening job
  {
    id: 13,
    client: "Rachel Green",
    service: "Security System Installation",
    date: dayAfterTomorrow,
    time: "19:00",
    duration: 1.5,
    status: "scheduled",
    address: "357 Park Ave",
  },
  // Edge case: Cancelled job
  {
    id: 14,
    client: "Michael Scott",
    service: "Office HVAC Repair",
    date: dayAfterTomorrow,
    time: "14:00",
    duration: 3,
    status: "cancelled",
    address: "1725 Slough Ave",
  },
  // Edge case: Completed job
  {
    id: 15,
    client: "Angela Moore",
    service: "Window Replacement",
    date: dayAfterTomorrow,
    time: "12:00",
    duration: 2,
    status: "completed",
    address: "468 Lake View Dr",
  },
  // Edge case: Short consultation
  {
    id: 16,
    client: "Kevin Lee",
    service: "Consultation",
    date: today,
    time: "13:30", // Starts right after George Miller
    duration: 0.5,
    status: "scheduled",
    address: "579 Main St",
  },
  // Edge case: Morning job
  {
    id: 17,
    client: "Patricia Clark",
    service: "Appliance Repair",
    date: today,
    time: "07:00",
    duration: 1.5,
    status: "completed",
    address: "680 Elm St",
  },
  // Edge case: Afternoon job
  {
    id: 18,
    client: "George Miller",
    service: "Garage Door Repair",
    date: today,
    time: "12:30", // Starts right after Sarah Johnson's job
    duration: 1,
    status: "scheduled",
    address: "888 Broadway",
  },
];
