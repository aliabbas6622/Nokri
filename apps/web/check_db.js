import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing SUPABASE_URL/NEXT_PUBLIC_SUPABASE_URL or SUPABASE_ANON_KEY/NEXT_PUBLIC_SUPABASE_ANON_KEY.');
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkData() {
  const { data: profiles, error: err1 } = await supabase.from('user_profiles').select('*');
  console.log('Profiles:', profiles, err1);

  const { data: jobs, error: err2 } = await supabase.from('job_listings').select('*');
  console.log('Jobs:', jobs, err2);
  
  const { data: tracking, error: err3 } = await supabase.from('application_tracking').select('*');
  console.log('Tracking:', tracking, err3);
}

checkData();
