import { JobStatus, QuickAction } from "@/types/schedule";

export const STATUS_COLORS: Record<JobStatus, string> = {
  scheduled: "#4A90E2",
  "in-progress": "#F5A623",
  completed: "#7ED321",
  cancelled: "#D0021B",
};

export const QUICK_ACTIONS: QuickAction[] = [
  { id: 1, title: "New Job", icon: "calendar.badge.plus", color: "#4A90E2" },
  { id: 2, title: "New Client", icon: "person.badge.plus", color: "#7ED321" },
  {
    id: 3,
    title: "Quick Visit",
    icon: "clock.badge.checkmark",
    color: "#F5A623",
  },
  {
    id: 4,
    title: "Block Time",
    icon: "calendar.badge.minus",
    color: "#D0021B",
  },
];

export const TIME_SLOT_START = 0; // 12 AM (Midnight)
export const TIME_SLOT_END = 23; // 11 PM
export const CALENDAR_GRID_CELLS = 42; // 6 rows x 7 days

