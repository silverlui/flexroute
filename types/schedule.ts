export type JobStatus = "scheduled" | "in-progress" | "completed" | "cancelled";

export type ViewMode = "day" | "list";

export interface Job {
  id: number;
  client: string;
  service: string;
  date: Date;
  time: string;
  duration: number;
  status: JobStatus;
  address: string;
}

export interface JobCardProps {
  job: Job;
  hasConflict?: boolean;
  onPress?: () => void;
}

export interface QuickAction {
  id: number;
  title: string;
  icon: string;
  color: string;
}

export interface TimeSlot {
  time: string;
  hour24: number;
}

