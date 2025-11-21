import { supabase } from './supabase';

/**
 * Database helper functions for FlexRoute
 * These functions use the Supabase client to interact with the database
 */

// ========== USERS ==========

export async function getCurrentUser() {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export async function getUserProfile(userId: string) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) throw error;
  return data;
}

// ========== CUSTOMERS ==========

export async function getCustomers(userId: string) {
  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .eq('user_id', userId)
    .order('name', { ascending: true });

  if (error) throw error;
  return data;
}

export async function getCustomerById(customerId: string) {
  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .eq('id', customerId)
    .single();

  if (error) throw error;
  return data;
}

export async function createCustomer(customer: {
  userId: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  serviceType: 'Pool' | 'Lawn' | 'HVAC';
  status?: 'Active' | 'Pending' | 'Issue';
  notes?: string;
  avatarUrl?: string;
}) {
  const { data, error } = await supabase
    .from('customers')
    .insert({
      user_id: customer.userId,
      name: customer.name,
      address: customer.address,
      latitude: customer.latitude.toString(),
      longitude: customer.longitude.toString(),
      service_type: customer.serviceType,
      status: customer.status || 'Active',
      notes: customer.notes,
      avatar_url: customer.avatarUrl,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateCustomer(customerId: string, updates: Partial<{
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  serviceType: 'Pool' | 'Lawn' | 'HVAC';
  status: 'Active' | 'Pending' | 'Issue';
  notes: string;
  avatarUrl: string;
  lastServiceDate: Date;
  nextServiceDate: Date;
}>) {
  const updateData: any = {};

  if (updates.name) updateData.name = updates.name;
  if (updates.address) updateData.address = updates.address;
  if (updates.latitude) updateData.latitude = updates.latitude.toString();
  if (updates.longitude) updateData.longitude = updates.longitude.toString();
  if (updates.serviceType) updateData.service_type = updates.serviceType;
  if (updates.status) updateData.status = updates.status;
  if (updates.notes !== undefined) updateData.notes = updates.notes;
  if (updates.avatarUrl !== undefined) updateData.avatar_url = updates.avatarUrl;
  if (updates.lastServiceDate) updateData.last_service_date = updates.lastServiceDate.toISOString();
  if (updates.nextServiceDate) updateData.next_service_date = updates.nextServiceDate.toISOString();

  updateData.updated_at = new Date().toISOString();

  const { data, error } = await supabase
    .from('customers')
    .update(updateData)
    .eq('id', customerId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteCustomer(customerId: string) {
  const { error } = await supabase
    .from('customers')
    .delete()
    .eq('id', customerId);

  if (error) throw error;
}

// ========== JOBS ==========

export async function getJobs(userId: string, startDate?: Date, endDate?: Date) {
  let query = supabase
    .from('jobs')
    .select(`
      *,
      customer:customers(*)
    `)
    .eq('user_id', userId)
    .order('date', { ascending: true });

  if (startDate) {
    query = query.gte('date', startDate.toISOString());
  }
  if (endDate) {
    query = query.lte('date', endDate.toISOString());
  }

  const { data, error } = await query;

  if (error) throw error;
  return data;
}

export async function getJobsByCustomer(customerId: string) {
  const { data, error } = await supabase
    .from('jobs')
    .select('*')
    .eq('customer_id', customerId)
    .order('date', { ascending: true });

  if (error) throw error;
  return data;
}

export async function getJobById(jobId: string) {
  const { data, error } = await supabase
    .from('jobs')
    .select(`
      *,
      customer:customers(*)
    `)
    .eq('id', jobId)
    .single();

  if (error) throw error;
  return data;
}

export async function createJob(job: {
  userId: string;
  customerId: string;
  date: Date;
  time: string;
  status?: 'Scheduled' | 'Completed' | 'In Progress' | 'Rescheduled' | 'Cancelled';
  weatherImpact?: 'None' | 'Low' | 'High';
  weatherNote?: string;
  predictedDuration?: string;
}) {
  const { data, error } = await supabase
    .from('jobs')
    .insert({
      user_id: job.userId,
      customer_id: job.customerId,
      date: job.date.toISOString(),
      time: job.time,
      status: job.status || 'Scheduled',
      weather_impact: job.weatherImpact || 'None',
      weather_note: job.weatherNote,
      predicted_duration: job.predictedDuration,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateJob(jobId: string, updates: Partial<{
  date: Date;
  time: string;
  status: 'Scheduled' | 'Completed' | 'In Progress' | 'Rescheduled' | 'Cancelled';
  weatherImpact: 'None' | 'Low' | 'High';
  weatherNote: string;
  predictedDuration: string;
}>) {
  const updateData: any = {};

  if (updates.date) updateData.date = updates.date.toISOString();
  if (updates.time) updateData.time = updates.time;
  if (updates.status) updateData.status = updates.status;
  if (updates.weatherImpact) updateData.weather_impact = updates.weatherImpact;
  if (updates.weatherNote !== undefined) updateData.weather_note = updates.weatherNote;
  if (updates.predictedDuration) updateData.predicted_duration = updates.predictedDuration;

  updateData.updated_at = new Date().toISOString();

  const { data, error } = await supabase
    .from('jobs')
    .update(updateData)
    .eq('id', jobId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteJob(jobId: string) {
  const { error } = await supabase
    .from('jobs')
    .delete()
    .eq('id', jobId);

  if (error) throw error;
}

// ========== REALTIME SUBSCRIPTIONS ==========

/**
 * Subscribe to realtime changes for jobs
 * @param userId - The user ID to filter by
 * @param callback - Function to call when jobs change
 */
export function subscribeToJobs(
  userId: string,
  callback: (payload: any) => void
) {
  return supabase
    .channel('jobs-changes')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'jobs',
        filter: `user_id=eq.${userId}`,
      },
      callback
    )
    .subscribe();
}

/**
 * Subscribe to realtime changes for customers
 * @param userId - The user ID to filter by
 * @param callback - Function to call when customers change
 */
export function subscribeToCustomers(
  userId: string,
  callback: (payload: any) => void
) {
  return supabase
    .channel('customers-changes')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'customers',
        filter: `user_id=eq.${userId}`,
      },
      callback
    )
    .subscribe();
}
