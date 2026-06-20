/**
 * API types and utilities for Nokri backend services
 */

export interface UserProfile {
  id?: string;
  user_id?: string;
  full_name: string;
  email: string;
  phone?: string;
  location?: string;
  linkedin?: string;
  github?: string;
  website?: string;
  summary?: string;
  skills?: string[];
  work_experience?: Array<{
    company: string;
    title: string;
    start_date: string;
    end_date?: string;
    description: string;
  }>;
  education?: Array<{
    institution: string;
    degree: string;
    field?: string;
    start_date: string;
    end_date?: string;
  }>;
  projects?: Array<{
    name: string;
    description: string;
    url?: string;
  }>;
  certifications?: string[];
  languages?: string[];
}

export interface JobObject {
  id: string;
  title: string;
  company: string;
  location?: string;
  salary_min?: number;
  salary_max?: number;
  salary_currency?: string;
  job_type?: string;
  jd_text: string;
  apply_url?: string;
  date_posted?: string;
  source?: string;
  source_score?: number;
  created_at?: string;
  updated_at?: string;
}

export interface CVRequest {
  user_profile: UserProfile;
  job: JobObject;
  template: 'modern' | 'minimal' | 'classic';
}

export interface CVResponse {
  cv_json: {
    full_name: string;
    summary: string;
    skills: string[];
    work_experience: Array<{
      title: string;
      company: string;
      bullets: string[];
    }>;
  };
  pdf_base64: string;
  template_used: string;
  token_usage: {
    input_tokens: number;
    output_tokens: number;
    total_tokens: number;
  };
}

export interface DiscoveryStageEvent {
  stage: 'searching' | 'filtering' | 'scraping' | 'structuring' | 'deduplicating' | 'done' | 'error';
  status?: 'pending' | 'in_progress' | 'completed' | 'failed';
  message?: string;
  data?: unknown;
}

export interface CVStageEvent {
  stage: 'analyzing' | 'tailoring' | 'structuring' | 'rendering' | 'done' | 'error';
  status?: 'pending' | 'in_progress' | 'completed' | 'failed';
  message?: string;
  data?: unknown;
}

/**
 * Discover jobs from the backend service
 */
export async function discoverJobs(
  options: { query: string; location: string; limit?: number },
  onProgress?: (event: DiscoveryStageEvent) => void
): Promise<JobObject[]> {
  const response = await fetch('/api/discover', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(options),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Discovery failed' }));
    throw new Error(error.error || 'Discovery failed');
  }

  const result = await response.json();
  return result.jobs || [];
}

/**
 * Stream discovery progress events
 */
export async function discoverJobsStream(
  options: { query: string; location: string; limit?: number },
  onProgress: (event: DiscoveryStageEvent) => void
): Promise<JobObject[]> {
  const response = await fetch('/api/discover/stream', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(options),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Discovery failed' }));
    throw new Error(error.error || 'Discovery failed');
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error('No response body');

  const decoder = new TextDecoder();
  let jobs: JobObject[] = [];

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value);
    const lines = chunk.split('\n').filter(line => line.trim());

    for (const line of lines) {
      try {
        const event = JSON.parse(line) as DiscoveryStageEvent;
        onProgress(event);

        if (event.stage === 'done' && event.data) {
          jobs = (event.data as { jobs: JobObject[] }).jobs || [];
        }
      } catch {
        // Skip invalid JSON lines
      }
    }
  }

  return jobs;
}

/**
 * Generate a tailored CV
 */
export async function generateCV(
  options: CVRequest,
  onProgress?: (event: CVStageEvent) => void
): Promise<CVResponse> {
  const response = await fetch('/api/cv/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(options),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'CV generation failed' }));
    throw new Error(error.error || 'CV generation failed');
  }

  return response.json();
}

/**
 * Stream CV generation progress events
 */
export async function generateCVStream(
  options: CVRequest,
  onProgress: (event: CVStageEvent) => void
): Promise<CVResponse> {
  const response = await fetch('/api/cv/generate/stream', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(options),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'CV generation failed' }));
    throw new Error(error.error || 'CV generation failed');
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error('No response body');

  const decoder = new TextDecoder();
  let result: CVResponse | null = null;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value);
    const lines = chunk.split('\n').filter(line => line.trim());

    for (const line of lines) {
      try {
        const event = JSON.parse(line) as CVStageEvent;
        onProgress(event);

        if (event.stage === 'done' && event.data) {
          result = event.data as CVResponse;
        }
      } catch {
        // Skip invalid JSON lines
      }
    }
  }

  if (!result) throw new Error('CV generation failed');
  return result;
}
