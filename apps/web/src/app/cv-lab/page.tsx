'use client';

import { useState } from 'react';
import { generateCV, type CVRequest, type CVResponse, type UserProfile } from '@/lib/api';

const DEMO_USER: UserProfile = {
  full_name: 'Alexander Vance',
  email: 'alex.vance@email.com',
  phone: '+1 (555) 123-4567',
  location: 'San Francisco, CA',
  linkedin: 'linkedin.com/in/alexvance',
  github: 'github.com/alexvance',
  website: 'alexvance.dev',
  summary: 'Product Designer & Strategist with 8+ years crafting AI-powered enterprise experiences.',
  skills: ['Systems Design', 'Figma', 'User Research', 'Prototyping', 'Design Tokens', 'Motion Design'],
  work_experience: [
    {
      company: 'TechFlow',
      title: 'Senior Product Designer',
      start_date: 'Jan 2021',
      end_date: 'Present',
      description: 'Lead designer for the core platform. Managed a team of 4 designers.'
    }
  ],
  education: [],
  projects: []
};

export default function CVLabPage() {
  const [jobDescription, setJobDescription] = useState('');
  const [template, setTemplate] = useState<'modern' | 'minimal' | 'classic'>('modern');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CVResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleTailor = async () => {
    if (!jobDescription.trim()) {
      setError('Please enter a job description');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const request: CVRequest = {
        user_profile: DEMO_USER,
        job: {
          title: 'Senior Product Designer',
          company: 'Target Company',
          jd_text: jobDescription,
        },
        template,
      };

      const response = await generateCV(request);
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate CV');
    } finally {
      setLoading(false);
    }
  };

  const downloadPdf = () => {
    if (!result?.pdf_base64) return;
    const byteCharacters = atob(result.pdf_base64);

    // Check if it's HTML fallback (WeasyPrint not available)
    if (byteCharacters.trim().startsWith('<!DOCTYPE') || byteCharacters.trim().startsWith('<html')) {
      // It's HTML - open in new tab
      const blob = new Blob([byteCharacters], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank');
      return;
    }

    // It's a real PDF
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `CV_${DEMO_USER.full_name.replace(' ', '_')}.pdf`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-[#fafaf8] text-[#1c1b1b]">
      {/* Header */}
      <header className="bg-[#fafaf8] flex justify-between items-center w-full px-6 h-16 sticky top-0 z-50 border-b border-[#e8e6e0]">
        <div className="flex items-center gap-4">
          <a href="/dashboard" className="material-symbols-outlined cursor-pointer active:opacity-80 text-[#1a1916]">arrow_back</a>
          <span className="font-serif text-lg font-bold tracking-tight">Nokri CV Lab</span>
        </div>
      </header>

      <main className="max-w-[960px] mx-auto p-6 flex flex-col gap-10">
        <section>
          <h1 className="font-serif text-[42px] leading-tight mb-2">CV Intelligence Lab</h1>
          <p className="text-[#65625a] text-[15px]">Select a template and provide a job description to generate a tailored version of your profile.</p>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-[#e8e6e0] border border-[#e8e6e0] overflow-hidden rounded-xl">
          {/* Left Column: Input */}
          <div className="p-6 bg-white flex flex-col gap-6">
            <div>
              <h3 className="text-[11px] tracking-[0.1em] uppercase text-[#494740] mb-4 font-medium">1. Choose Template</h3>
              <div className="flex gap-2">
                {(['modern', 'minimal', 'classic'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTemplate(t)}
                    className={`flex-1 py-3 text-[10px] tracking-[0.1em] uppercase transition-all rounded ${
                      template === t
                        ? 'bg-[#000] text-white'
                        : 'bg-[#f0ede6] text-[#494740] hover:bg-[#e6e2dc]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-[11px] tracking-[0.1em] uppercase text-[#494740] mb-4 font-medium">2. Job Description</h3>
              <textarea
                className="w-full bg-[#fafaf8] border border-[#e8e6e0] p-4 text-[13px] leading-[1.6] focus:outline-none focus:border-[#000] resize-none h-[240px] rounded-lg"
                placeholder="Paste the target job description here..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
              />
            </div>

            <button
              onClick={handleTailor}
              disabled={loading}
              className="w-full bg-[#000] text-white py-4 text-[11px] tracking-[0.1em] uppercase font-bold flex items-center justify-center gap-2 hover:bg-[#222] transition-colors disabled:opacity-50"
            >
              {loading ? 'Processing...' : 'Tailor CV with AI'}
            </button>

            {error && (
              <div className="p-4 bg-[#ffdad6] text-[#93000a] text-[13px] rounded-lg border border-[#ffb4ab]">
                {error}
              </div>
            )}
          </div>

          {/* Right Column: Preview/Result */}
          <div className="p-6 bg-[#fafaf8] flex flex-col items-center justify-center min-h-[400px]">
            {!result && !loading && (
              <div className="text-center opacity-30 flex flex-col items-center gap-4">
                <span className="material-symbols-outlined text-[64px]">auto_fix</span>
                <p className="text-[13px] uppercase tracking-widest">Preview will appear here</p>
              </div>
            )}

            {loading && (
              <div className="flex flex-col items-center gap-4 text-[#494740]">
                <div className="w-12 h-12 border-2 border-[#e8e6e0] border-t-[#000] rounded-full animate-spin"></div>
                <p className="text-[13px] uppercase tracking-widest">Tailoring content...</p>
              </div>
            )}

            {result && !loading && (
              <div className="w-full h-full flex flex-col gap-6">
                <div className="flex justify-between items-center w-full">
                  <h3 className="text-[11px] tracking-[0.1em] uppercase text-[#494740] font-medium">Tailored Result</h3>
                  <button onClick={downloadPdf} className="flex items-center gap-2 text-[11px] uppercase tracking-widest font-bold border-b border-[#000] pb-0.5">
                    Download PDF
                    <span className="material-symbols-outlined text-[16px]">download</span>
                  </button>
                </div>

                <div className="bg-white shadow-sm border border-[#e8e6e0] p-8 rounded-lg flex-grow overflow-y-auto max-h-[500px]">
                  <h2 className="font-serif text-2xl font-bold mb-1">{result.cv_json.full_name}</h2>
                  <p className="text-[12px] text-[#65625a] mb-6 leading-relaxed italic">{result.cv_json.summary}</p>

                  <div className="space-y-6">
                    <section>
                      <h4 className="text-[10px] tracking-[0.2em] uppercase font-bold text-[#86837f] border-b border-[#e8e6e0] mb-3 pb-1">Experience</h4>
                      {result.cv_json.work_experience.map((exp, i) => (
                        <div key={i} className="mb-4 last:mb-0">
                          <div className="flex justify-between items-baseline mb-1">
                            <span className="font-bold text-[14px]">{exp.title}</span>
                            <span className="text-[11px] text-[#86837f]">{exp.start_date} - {exp.end_date}</span>
                          </div>
                          <p className="text-[12px] text-[#000] font-medium mb-2">{exp.company}</p>
                          <ul className="list-disc pl-4 space-y-1">
                            {exp.bullets.map((b, j) => (
                              <li key={j} className="text-[12px] text-[#494740]">{b}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </section>

                    <section>
                      <h4 className="text-[10px] tracking-[0.2em] uppercase font-bold text-[#86837f] border-b border-[#e8e6e0] mb-3 pb-1">Skills</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {result.cv_json.skills.map((s, i) => (
                          <span key={i} className="px-2.5 py-1 bg-[#f0ede6] text-[#494740] text-[10px] rounded">{s}</span>
                        ))}
                      </div>
                    </section>
                  </div>
                </div>
                <div className="text-[10px] text-[#86837f] uppercase tracking-widest text-right">
                  AI Cost: ${result.token_usage.estimated_cost_usd.toFixed(4)}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 w-full bg-[#fafaf8] border-t border-[#e8e6e0] h-16 flex items-center justify-around px-2 z-50 md:hidden">
        <a href="/dashboard" className="flex flex-col items-center gap-1 text-zinc-500">
          <span className="material-symbols-outlined">dashboard</span>
          <span className="text-[10px] uppercase tracking-[0.05em]">Dash</span>
        </a>
        <a href="/evaluation" className="flex flex-col items-center gap-1 text-zinc-500">
          <span className="material-symbols-outlined">analytics</span>
          <span className="text-[10px] uppercase tracking-[0.05em]">Eval</span>
        </a>
        <a href="/cv-lab" className="flex flex-col items-center gap-1 text-[#1a1916] font-bold">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>edit_note</span>
          <span className="text-[10px] uppercase tracking-[0.05em]">Lab</span>
        </a>
        <a href="/tracker" className="flex flex-col items-center gap-1 text-zinc-500">
          <span className="material-symbols-outlined">assignment</span>
          <span className="text-[10px] uppercase tracking-[0.05em]">Track</span>
        </a>
      </nav>
    </div>
  );
}
