# Database Setup Guide

FlexRoute uses Supabase (PostgreSQL) with Drizzle ORM for database management.

## Architecture

- **Supabase Client**: Used directly in the React Native app for queries
- **Drizzle ORM**: Used for schema definition and migrations
- **Database**: PostgreSQL hosted on Supabase

This hybrid approach gives you:
- Type-safe schema definitions with Drizzle
- Easy migrations with drizzle-kit
- Direct database access from mobile app
- Row Level Security (RLS) support
- Real-time subscriptions
- Built-in authentication

## Setup Instructions

### 1. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your Supabase credentials:

```bash
cp .env.example .env.local
```

Get your credentials from [Supabase Dashboard](https://supabase.com/dashboard):

1. **EXPO_PUBLIC_SUPABASE_URL**: Project Settings > API > Project URL
2. **EXPO_PUBLIC_SUPABASE_KEY**: Project Settings > API > Project API keys > anon/public
3. **DATABASE_URL**: Project Settings > Database > Connection string > Transaction pooler

Your `.env.local` should look like:

```env
EXPO_PUBLIC_SUPABASE_URL=https://ufcfudpnpdtavrwuegty.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
DATABASE_URL=postgresql://postgres.ufcfudpnpdtavrwuegty:YOUR_PASSWORD@aws-0-us-west-1.pooler.supabase.com:6543/postgres
```

### 2. Push Schema to Supabase

Run the following command to create tables in your Supabase database:

```bash
npm run db:push
```

This will create:
- `users` table
- `customers` table
- `jobs` table
- All necessary enums and relationships

### 3. (Optional) Enable Row Level Security

For production apps, you should enable Row Level Security (RLS) in Supabase:

1. Go to Supabase Dashboard > Authentication > Policies
2. Enable RLS for each table
3. Add policies to restrict access (examples below)

Example RLS policies:

```sql
-- Customers: Users can only see their own customers
CREATE POLICY "Users can view own customers"
ON customers FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own customers"
ON customers FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own customers"
ON customers FOR UPDATE
USING (auth.uid() = user_id);

-- Jobs: Users can only see their own jobs
CREATE POLICY "Users can view own jobs"
ON jobs FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own jobs"
ON jobs FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own jobs"
ON jobs FOR UPDATE
USING (auth.uid() = user_id);
```

## Database Schema

### Tables

#### `users`
- `id` (uuid, primary key)
- `first_name` (varchar)
- `last_name` (varchar)
- `email` (varchar, unique)
- `avatar_url` (text)
- `created_at` (timestamp)
- `updated_at` (timestamp)

#### `customers`
- `id` (uuid, primary key)
- `user_id` (uuid, foreign key → users)
- `name` (varchar)
- `address` (text)
- `latitude` (decimal)
- `longitude` (decimal)
- `service_type` (enum: 'Pool', 'Lawn', 'HVAC')
- `status` (enum: 'Active', 'Pending', 'Issue')
- `last_service_date` (timestamp)
- `next_service_date` (timestamp)
- `notes` (text)
- `avatar_url` (text)
- `created_at` (timestamp)
- `updated_at` (timestamp)

#### `jobs`
- `id` (uuid, primary key)
- `user_id` (uuid, foreign key → users)
- `customer_id` (uuid, foreign key → customers)
- `date` (timestamp)
- `time` (varchar)
- `status` (enum: 'Scheduled', 'Completed', 'In Progress', 'Rescheduled', 'Cancelled')
- `weather_impact` (enum: 'None', 'Low', 'High')
- `weather_note` (text)
- `predicted_duration` (varchar)
- `created_at` (timestamp)
- `updated_at` (timestamp)

## Usage

### Basic Queries

```typescript
import { getCustomers, createCustomer, updateCustomer } from '@/lib/database';
import { getCurrentUser } from '@/lib/database';

// Get current user
const user = await getCurrentUser();

// Get all customers
const customers = await getCustomers(user.id);

// Create a customer
const newCustomer = await createCustomer({
  userId: user.id,
  name: 'John Doe',
  address: '123 Main St',
  latitude: 26.5629,
  longitude: -81.9495,
  serviceType: 'Pool',
  notes: 'Gate code: 1234',
});

// Update a customer
await updateCustomer(customerId, {
  status: 'Active',
  nextServiceDate: new Date('2025-12-01'),
});
```

### Real-time Subscriptions

```typescript
import { subscribeToJobs } from '@/lib/database';

// Subscribe to job changes
const subscription = subscribeToJobs(userId, (payload) => {
  console.log('Job changed:', payload);
  // Update your UI here
});

// Unsubscribe when done
subscription.unsubscribe();
```

### Direct Supabase Queries

You can also use the Supabase client directly:

```typescript
import { supabase } from '@/lib/supabase';

const { data, error } = await supabase
  .from('customers')
  .select('*')
  .eq('status', 'Active')
  .order('name');
```

## Database Commands

```bash
# Push schema changes to database (for development)
npm run db:push

# Generate migration files from schema
npm run db:generate

# Apply migrations
npm run db:migrate

# Open Drizzle Studio (visual database browser)
npm run db:studio
```

## Migration Workflow

### Development
Use `npm run db:push` to quickly sync schema changes to your database during development.

### Production
1. Make schema changes in `db/schema.ts`
2. Generate migration: `npm run db:generate`
3. Review generated SQL in `drizzle/` folder
4. Apply migration: `npm run db:migrate`

## Troubleshooting

### Connection Error
- Verify your `DATABASE_URL` in `.env.local`
- Check that your database password is correct
- Ensure you're using the Transaction pooler connection string

### Schema Push Failed
- Check if tables already exist
- Drop tables in Supabase dashboard if needed
- Run `npm run db:push` again

### RLS Blocking Queries
- Ensure you're authenticated via `supabase.auth.signIn()`
- Check your RLS policies in Supabase dashboard
- For testing, you can temporarily disable RLS

## Next Steps

1. Set up authentication (see Supabase Auth docs)
2. Enable Row Level Security policies
3. Migrate mock data to database
4. Update app components to use database queries
