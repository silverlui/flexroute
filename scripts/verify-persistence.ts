import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

// Load environment variables
config({ path: '.env.local' });

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.EXPO_PUBLIC_SUPABASE_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
    console.error('❌ Missing environment variables!');
    process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function verifyPersistence() {
    console.log('🔍 Verifying Data Persistence...\n');

    const email = `test_persistence_${Date.now()}@example.com`;
    const password = 'testpassword123';

    try {
        // 1. Sign Up
        console.log(`1. Signing up test user: ${email}`);
        const { data: authData, error: authError } = await supabase.auth.signUp({
            email,
            password,
        });

        if (authError) throw authError;
        if (!authData.user) throw new Error('No user returned from signUp');

        console.log('✅ User created:', authData.user.id);

        // 1.5 Create public user profile (required for foreign key constraints)
        console.log('1.5 Creating public user profile...');
        const { error: profileError } = await supabase
            .from('users')
            .insert({
                id: authData.user.id,
                first_name: 'Test',
                last_name: 'User',
                email: email
            });

        if (profileError) throw profileError;
        console.log('✅ Public user profile created');

        // 2. Insert Customer
        console.log('\n2. Inserting test customer...');
        const customerData = {
            user_id: authData.user.id,
            name: 'Test Customer',
            address: '123 Test St',
            latitude: 26.6,
            longitude: -81.9,
            service_type: 'Lawn',
            status: 'Active',
            notes: 'Test notes'
        };

        const { data: customer, error: insertError } = await supabase
            .from('customers')
            .insert(customerData)
            .select()
            .single();

        if (insertError) throw insertError;
        console.log('✅ Customer inserted:', customer.id);

        // 3. Verify Customer Persistence
        console.log('\n3. Verifying customer persistence...');
        const { data: fetchedCustomer, error: fetchError } = await supabase
            .from('customers')
            .select('*')
            .eq('id', customer.id)
            .single();

        if (fetchError) throw fetchError;
        if (!fetchedCustomer) throw new Error('Customer not found');
        if (fetchedCustomer.name !== customerData.name) throw new Error('Customer name mismatch');

        console.log('✅ Customer verified from DB');

        // 4. Insert Job
        console.log('\n4. Inserting test job...');
        const jobData = {
            user_id: authData.user.id,
            customer_id: customer.id,
            date: new Date().toISOString(),
            time: '10:00 AM',
            status: 'Scheduled',
            weather_impact: 'None'
        };

        const { data: job, error: jobError } = await supabase
            .from('jobs')
            .insert(jobData)
            .select()
            .single();

        if (jobError) throw jobError;
        console.log('✅ Job inserted:', job.id);

        // 5. Verify Job Persistence
        console.log('\n5. Verifying job persistence...');
        const { data: fetchedJob, error: fetchJobError } = await supabase
            .from('jobs')
            .select('*')
            .eq('id', job.id)
            .single();

        if (fetchJobError) throw fetchJobError;
        if (!fetchedJob) throw new Error('Job not found');

        console.log('✅ Job verified from DB');

        // Cleanup (optional, but good practice)
        console.log('\n6. Cleaning up...');
        await supabase.from('jobs').delete().eq('id', job.id);
        await supabase.from('customers').delete().eq('id', customer.id);
        // Cannot delete user easily without admin key, but that's fine for now.

        console.log('\n✅✅✅ VERIFICATION SUCCESSFUL: Data persistence is working! ✅✅✅');

    } catch (error: any) {
        console.error('❌ Verification Failed:', error.message || error);
        process.exit(1);
    }
}

verifyPersistence();
