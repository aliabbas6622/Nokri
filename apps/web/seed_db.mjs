import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const seedUserId = process.env.SEED_USER_ID;

if (!supabaseUrl || !supabaseServiceKey || !seedUserId) {
  throw new Error('Missing SUPABASE_URL/NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, or SEED_USER_ID.');
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const DUMMY_PROFILE = {
  user_id: seedUserId,
  full_name: 'Ali Abbas',
  email: 'ali.abbas@example.com',
  phone: '+92 300 1234567',
  location: 'Lahore, Pakistan',
  linkedin: 'linkedin.com/in/aliabbas',
  github: 'github.com/aliabbas6622',
  website: 'aliabbas.dev',
  summary: 'Experienced Software Engineer with a focus on AI and automation. Building next-gen job automation tools with full-stack capabilities.',
  skills: ['Python', 'Next.js', 'TypeScript', 'AI Agents', 'Scraping', 'React', 'Node.js', 'Supabase'],
  work_experience: [
    {
      company: 'Nokri AI',
      title: 'Lead Developer',
      start_date: '2023-01-01',
      end_date: 'Present',
      description: 'Building next-gen job automation tools. Integrated LLM-based autonomous reasoning engines.'
    },
    {
      company: 'TechFlow',
      title: 'Full Stack Engineer',
      start_date: '2021-06-01',
      end_date: '2022-12-31',
      description: 'Developed scalable web applications and RESTful APIs.'
    }
  ],
  education: [
    {
      institution: 'University of Engineering',
      degree: 'B.S.',
      field: 'Computer Science',
      end_date: '2021-05-30'
    }
  ],
  projects: [
    {
      name: 'CV Maker Engine',
      description: 'An AI tool that tailors resumes to specific job descriptions.',
      tech_stack: ['Python', 'FastAPI', 'OpenAI']
    }
  ]
};

const DUMMY_JOBS = [
  {
    title: 'Senior Product Designer',
    company: 'Linear',
    location: 'San Francisco, CA (Remote)',
    salary_min: 140000,
    salary_max: 200000,
    salary_currency: 'USD',
    job_type: 'Full-time',
    jd_text: 'We are looking for a Senior Product Designer to lead design for core AI workspace features. You will be responsible for end-to-end product design, from research and ideation to prototyping and high-fidelity visual design. Strong experience with design systems and Figma is required.',
    apply_url: 'https://linear.app/careers',
    date_posted: new Date().toISOString().split('T')[0],
    source: 'LinkedIn',
    source_score: 95
  },
  {
    title: 'Staff Engineer',
    company: 'Stripe',
    location: 'Remote',
    salary_min: 180000,
    salary_max: 250000,
    salary_currency: 'USD',
    job_type: 'Full-time',
    jd_text: 'Stripe is seeking a Staff Engineer to architect and build the next generation of our payment infrastructure. You should have deep expertise in distributed systems, high availability, and backend engineering in Python or Go.',
    apply_url: 'https://stripe.com/jobs',
    date_posted: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 4 days ago
    source: 'Company Website',
    source_score: 98
  },
  {
    title: 'Data Architect',
    company: 'Snowflake',
    location: 'San Mateo, CA',
    salary_min: 160000,
    salary_max: 220000,
    salary_currency: 'USD',
    job_type: 'Full-time',
    jd_text: 'Snowflake is hiring a Data Architect. You will design scalable data models, optimize data pipelines, and work closely with product teams to enable advanced analytics capabilities.',
    apply_url: 'https://careers.snowflake.com',
    date_posted: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 7 days ago
    source: 'Indeed',
    source_score: 85
  },
  {
    title: 'Frontend Architect',
    company: 'Vercel',
    location: 'Remote',
    salary_min: 150000,
    salary_max: 210000,
    salary_currency: 'USD',
    job_type: 'Full-time',
    jd_text: 'Vercel needs a Frontend Architect to shape the future of our dashboard and edge network configuration interfaces. Deep React and Next.js knowledge is critical.',
    apply_url: 'https://vercel.com/careers',
    date_posted: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 2 days ago
    source: 'Hacker News',
    source_score: 90
  }
];

async function seedData() {
  console.log('Seeding Database...');
  
  // 1. Insert Profile
  const { data: profileData, error: profileErr } = await supabase
    .from('user_profiles')
    .insert([DUMMY_PROFILE])
    .select()
    .single();
    
  if (profileErr) {
    console.error('Error inserting profile:', profileErr);
    return;
  }
  console.log('Inserted Profile ID:', profileData.id);

  // 2. Insert Jobs
  const { data: jobsData, error: jobsErr } = await supabase
    .from('job_listings')
    .insert(DUMMY_JOBS.map((job) => ({ ...job, user_id: seedUserId })))
    .select();

  if (jobsErr) {
    console.error('Error inserting jobs:', jobsErr);
    return;
  }
  console.log(`Inserted ${jobsData.length} jobs.`);

  // 3. Insert Tracking Data based on the jobs we just inserted
  const trackingRecords = [
    {
      user_id: seedUserId,
      job_id: jobsData.find(j => j.company === 'Linear').id,
      status: 'A+ GRADE',
      stage: 'Offer'
    },
    {
      user_id: seedUserId,
      job_id: jobsData.find(j => j.company === 'Stripe').id,
      status: 'A GRADE',
      stage: 'Onsite'
    },
    {
      user_id: seedUserId,
      job_id: jobsData.find(j => j.company === 'Snowflake').id,
      status: 'B+ GRADE',
      stage: 'Onsite'
    },
    {
      user_id: seedUserId,
      job_id: jobsData.find(j => j.company === 'Vercel').id,
      status: 'A- GRADE',
      stage: 'Technical'
    }
  ];

  const { data: trackingData, error: trackingErr } = await supabase
    .from('application_tracking')
    .insert(trackingRecords)
    .select();

  if (trackingErr) {
    console.error('Error inserting tracking:', trackingErr);
    return;
  }
  console.log(`Inserted ${trackingData.length} tracking records.`);
  console.log('Seeding completed successfully!');
}

seedData();
