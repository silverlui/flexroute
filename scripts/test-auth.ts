/**
 * Test Authentication Connection
 * Run with: npx ts-node scripts/test-auth.ts
 */

import { config } from 'dotenv';
import { createClient } from '@supabase/supabase-js';

// Load environment variables
config({ path: '.env.local' });

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.EXPO_PUBLIC_SUPABASE_KEY;

console.log('🔍 Testing Supabase Authentication...\n');

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('❌ Missing environment variables!');
  console.error('EXPO_PUBLIC_SUPABASE_URL:', SUPABASE_URL ? '✓ Set' : '✗ Missing');
  console.error('EXPO_PUBLIC_SUPABASE_KEY:', SUPABASE_KEY ? '✓ Set' : '✗ Missing');
  process.exit(1);
}

console.log('✅ Environment variables loaded');
console.log('Supabase URL:', SUPABASE_URL);
console.log('Supabase Key:', SUPABASE_KEY.substring(0, 20) + '...\n');

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function testAuth() {
  try {
    // Test 1: Check if we can connect to Supabase
    console.log('Test 1: Testing connection...');
    const { data: healthCheck, error: healthError } = await supabase
      .from('users')
      .select('count')
      .limit(0);

    if (healthError && !healthError.message.includes('permission')) {
      throw healthError;
    }
    console.log('✅ Connection successful\n');

    // Test 2: List all users in auth
    console.log('Test 2: Fetching auth users...');
    console.log('Note: This test requires admin access, skipping for now.\n');

    // Prompt for credentials to test login
    console.log('📋 To test login with a specific user:');
    console.log('   1. Go to Supabase Dashboard > Authentication > Users');
    console.log('   2. Find your user');
    console.log('   3. Check if "Email Confirmed At" has a date');
    console.log('      - If blank: User must verify email before logging in');
    console.log('      - If has date: User can log in\n');

    console.log('💡 Common Issues:');
    console.log('   1. Email not confirmed (check "Email Confirmed At" column)');
    console.log('   2. Wrong password');
    console.log('   3. Wrong Supabase URL or Key\n');

    console.log('🔧 Quick Fix:');
    console.log('   To disable email confirmation for testing:');
    console.log('   Supabase Dashboard > Authentication > Providers > Email');
    console.log('   → Toggle "Confirm email" OFF\n');

  } catch (error: any) {
    console.error('❌ Error:', error.message);
  }
}

testAuth();
