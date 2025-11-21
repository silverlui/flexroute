/**
 * Test Database Connection
 * Run with: npx ts-node scripts/test-connection.ts
 */

import { config } from 'dotenv';
import postgres from 'postgres';

// Load environment variables
config({ path: '.env.local' });

const DATABASE_URL = process.env.DATABASE_URL;

console.log('🔍 Testing database connection...\n');

if (!DATABASE_URL) {
  console.error('❌ DATABASE_URL is not set in .env.local');
  process.exit(1);
}

// Mask password in output
const maskedUrl = DATABASE_URL.replace(/:[^:@]+@/, ':****@');
console.log('Connection string (masked):', maskedUrl);
console.log('');

async function testConnection() {
  let client;

  try {
    console.log('Attempting to connect...');

    // Try connection with prepare: false (required for Supabase pooler)
    client = postgres(DATABASE_URL!, {
      prepare: false,
      max: 1,
      idle_timeout: 20,
      connect_timeout: 10
    });

    // Test query
    const result = await client`SELECT version()`;

    console.log('✅ Connection successful!');
    console.log('PostgreSQL version:', result[0].version.split('\n')[0]);
    console.log('');
    console.log('Your database connection is working correctly.');
    console.log('You can now run: npm run db:push');

  } catch (error: any) {
    console.error('❌ Connection failed!\n');
    console.error('Error:', error.message);
    console.error('');

    if (error.message.includes('Tenant or user not found')) {
      console.log('📋 Troubleshooting steps:');
      console.log('');
      console.log('1. Verify your DATABASE_URL in .env.local');
      console.log('   Go to: Supabase Dashboard > Project Settings > Database');
      console.log('');
      console.log('2. Get the correct connection string:');
      console.log('   - Click "Connection string" tab');
      console.log('   - Use "Connection string" mode (NOT "Connection pooling")');
      console.log('   - Copy the "URI" format');
      console.log('   - It should look like:');
      console.log('     postgresql://postgres.PROJECT_REF:PASSWORD@aws-0-REGION.pooler.supabase.com:6543/postgres');
      console.log('');
      console.log('3. Common issues:');
      console.log('   ❌ Wrong region (check if it\'s us-west-1, us-east-1, etc.)');
      console.log('   ❌ Wrong password (make sure to replace [YOUR-PASSWORD])');
      console.log('   ❌ Wrong project reference');
      console.log('');
      console.log('4. Alternative: Try direct connection (port 5432)');
      console.log('   Change port from :6543 to :5432 in your DATABASE_URL');
      console.log('   Example: ...pooler.supabase.com:5432/postgres');
    } else if (error.message.includes('timeout')) {
      console.log('⏱️  Connection timeout - check your internet connection or firewall');
    } else {
      console.log('For more help, check: https://supabase.com/docs/guides/database/connecting-to-postgres');
    }

    process.exit(1);
  } finally {
    if (client) {
      await client.end();
    }
  }
}

testConnection();
