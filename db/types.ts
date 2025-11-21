import { InferSelectModel, InferInsertModel } from 'drizzle-orm';
import { users, customers, jobs } from './schema';

// Select types (for reading from database)
export type User = InferSelectModel<typeof users>;
export type Customer = InferSelectModel<typeof customers>;
export type Job = InferSelectModel<typeof jobs>;

// Insert types (for inserting into database)
export type NewUser = InferInsertModel<typeof users>;
export type NewCustomer = InferInsertModel<typeof customers>;
export type NewJob = InferInsertModel<typeof jobs>;

// Enums
export type ServiceType = 'Pool' | 'Lawn' | 'HVAC';
export type CustomerStatus = 'Active' | 'Pending' | 'Issue';
export type JobStatus = 'Scheduled' | 'Completed' | 'In Progress' | 'Rescheduled' | 'Cancelled';
export type WeatherImpact = 'None' | 'Low' | 'High';
