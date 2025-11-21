/**
 * Database Seeding Script
 *
 * This script seeds the database with mock data from MockData.ts
 * Run with: npx ts-node scripts/seed-database.ts
 *
 * IMPORTANT: You need to have a user account created in Supabase first.
 * You can create one via Supabase Dashboard > Authentication > Add User
 * Or use the Supabase Auth signup flow in your app.
 */

import { config } from 'dotenv';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { users, customers, jobs } from '../db/schema';
import { MOCK_CUSTOMERS, MOCK_JOBS, CURRENT_USER } from '../constants/MockData';

// Load environment variables
config({ path: '.env.local' });

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  throw new Error('DATABASE_URL is not set in .env.local');
}

// Create connection
const client = postgres(DATABASE_URL, { prepare: false });
const db = drizzle(client);

async function seed() {
  try {
    console.log('🌱 Starting database seeding...\n');

    // Step 1: Create user
    console.log('Creating user...');
    const [user] = await db
      .insert(users)
      .values({
        firstName: CURRENT_USER.firstName,
        lastName: CURRENT_USER.lastName,
        email: CURRENT_USER.email,
        avatarUrl: CURRENT_USER.avatarUrl,
      })
      .returning();
    console.log(`✅ User created: ${user.firstName} ${user.lastName} (${user.id})\n`);

    // Step 2: Create customers
    console.log(`Creating ${MOCK_CUSTOMERS.length} customers...`);
    const customerMap = new Map<string, string>(); // Map old ID to new UUID

    for (const mockCustomer of MOCK_CUSTOMERS) {
      const [customer] = await db
        .insert(customers)
        .values({
          userId: user.id,
          name: mockCustomer.name,
          address: mockCustomer.address,
          latitude: mockCustomer.latitude.toString(),
          longitude: mockCustomer.longitude.toString(),
          serviceType: mockCustomer.serviceType,
          status: mockCustomer.status,
          lastServiceDate: new Date(mockCustomer.lastServiceDate),
          nextServiceDate: new Date(mockCustomer.nextServiceDate),
          notes: mockCustomer.notes,
          avatarUrl: mockCustomer.avatarUrl,
        })
        .returning();

      customerMap.set(mockCustomer.id, customer.id);
    }
    console.log(`✅ Created ${MOCK_CUSTOMERS.length} customers\n`);

    // Step 3: Create jobs
    console.log(`Creating ${MOCK_JOBS.length} jobs...`);
    let jobCount = 0;

    for (const mockJob of MOCK_JOBS) {
      const newCustomerId = customerMap.get(mockJob.customerId);

      if (!newCustomerId) {
        console.warn(`⚠️  Skipping job ${mockJob.id}: customer ${mockJob.customerId} not found`);
        continue;
      }

      await db.insert(jobs).values({
        userId: user.id,
        customerId: newCustomerId,
        date: new Date(mockJob.date),
        time: mockJob.time,
        status: mockJob.status,
        weatherImpact: mockJob.weatherImpact,
        weatherNote: mockJob.weatherNote,
        predictedDuration: mockJob.predictedDuration,
      });

      jobCount++;
    }
    console.log(`✅ Created ${jobCount} jobs\n`);

    // Summary
    console.log('🎉 Database seeding completed successfully!\n');
    console.log('Summary:');
    console.log(`  - 1 user`);
    console.log(`  - ${MOCK_CUSTOMERS.length} customers`);
    console.log(`  - ${jobCount} jobs`);
    console.log('\n💡 You can now query this data in your app using the user ID:', user.id);

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  } finally {
    await client.end();
  }
}

// Run the seed function
seed().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
