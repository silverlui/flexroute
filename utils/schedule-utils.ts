import { Job, TimeSlot } from "@/types/schedule";
import { isSameDay } from "./date-utils";
import {
  CALENDAR_GRID_CELLS,
  TIME_SLOT_END,
  TIME_SLOT_START,
} from "@/constants/schedule";

export const getJobsForDate = (jobs: Job[], date: Date): Job[] => {
  return jobs.filter((job) => isSameDay(job.date, date));
};

export const hasJobsOnDate = (jobs: Job[], date: Date): boolean => {
  return jobs.some((job) => isSameDay(job.date, date));
};

export const getCalendarDays = (selectedDate: Date): (Date | null)[] => {
  const year = selectedDate.getFullYear();
  const month = selectedDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startingDayOfWeek = firstDay.getDay();
  const days: (Date | null)[] = [];

  // Add empty slots for days before month starts
  for (let i = 0; i < startingDayOfWeek; i++) {
    days.push(null);
  }

  // Add all days of the month
  for (let day = 1; day <= lastDay.getDate(); day++) {
    days.push(new Date(year, month, day));
  }

  // Add empty slots to fill out 6 rows (42 cells) for consistent height
  while (days.length < CALENDAR_GRID_CELLS) {
    days.push(null);
  }

  return days;
};

const formatTimeAMPM = (hour24: number): string => {
  if (hour24 === 0) return "12 AM";
  if (hour24 === 12) return "12 PM";
  if (hour24 < 12) return `${hour24} AM`;
  return `${hour24 - 12} PM`;
};

export const generateTimeSlots = (): TimeSlot[] => {
  const slots: TimeSlot[] = [];
  const totalSlots = TIME_SLOT_END - TIME_SLOT_START + 1;

  for (let i = 0; i < totalSlots; i++) {
    const hour = i + TIME_SLOT_START;
    slots.push({
      time: formatTimeAMPM(hour),
      hour24: hour,
    });
  }

  return slots;
};

export const getJobsAtTime = (jobs: Job[], hour24: number): Job[] => {
  return jobs.filter((job) => {
    const [jobHour] = job.time.split(":").map(Number);
    return jobHour === hour24;
  });
};

