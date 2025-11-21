import { pgTable, text, varchar, decimal, timestamp, pgEnum, uuid } from "drizzle-orm/pg-core";

// Enums for service types and statuses
export const serviceTypeEnum = pgEnum('service_type', ['Pool', 'Lawn', 'HVAC']);
export const customerStatusEnum = pgEnum('customer_status', ['Active', 'Pending', 'Issue']);
export const jobStatusEnum = pgEnum('job_status', ['Scheduled', 'Completed', 'In Progress', 'Rescheduled', 'Cancelled']);
export const weatherImpactEnum = pgEnum('weather_impact', ['None', 'Low', 'High']);

// Users table
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  firstName: varchar('first_name', { length: 100 }).notNull(),
  lastName: varchar('last_name', { length: 100 }).notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  avatarUrl: text('avatar_url'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Customers table
export const customers = pgTable('customers', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 255 }).notNull(),
  address: text('address').notNull(),
  latitude: decimal('latitude', { precision: 10, scale: 7 }).notNull(),
  longitude: decimal('longitude', { precision: 10, scale: 7 }).notNull(),
  serviceType: serviceTypeEnum('service_type').notNull(),
  status: customerStatusEnum('status').notNull().default('Active'),
  lastServiceDate: timestamp('last_service_date'),
  nextServiceDate: timestamp('next_service_date'),
  notes: text('notes'),
  avatarUrl: text('avatar_url'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Jobs table
export const jobs = pgTable('jobs', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  customerId: uuid('customer_id').notNull().references(() => customers.id, { onDelete: 'cascade' }),
  date: timestamp('date').notNull(),
  time: varchar('time', { length: 20 }).notNull(),
  status: jobStatusEnum('status').notNull().default('Scheduled'),
  weatherImpact: weatherImpactEnum('weather_impact').notNull().default('None'),
  weatherNote: text('weather_note'),
  predictedDuration: varchar('predicted_duration', { length: 20 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});
