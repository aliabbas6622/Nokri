'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function OnboardingPage() {
  const [step, setStep] = useState(1);
  const [goal, setGoal] = useState('');
  const router = useRouter();

  const goals = [
    { id: 'comp', label: 'Maximize compensation', icon: 'payments', desc: 'Prioritize salary, equity, and total compensation' },
    { id: 'growth', label: 'Fast career growth', icon: 'trending_up', desc: 'Focus on roles with clear advancement paths' },
    { id: 'wlb', label: 'Work-life balance', icon: 'balance', desc: 'Prioritize roles with sustainable hours and flexibility' },
    { id: 'impact', label: 'Prestige & impact', icon: 'workspace_premium', desc: 'Target high-craft teams at top-tier companies' },
  ];

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      router.push('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-[#fafaf8] flex flex-col font-sans">
      {/* Header */}
      <header className="px-6 py-4 flex justify-between items-center border-b border-[#e8e6e0] bg-white sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <span className="font-serif text-lg font-bold text-[#1a1916]">Nokri</span>
        </div>
        <button onClick={() => router.push('/dashboard')} className="text-[#65625a] hover:text-[#000] transition-colors text-[11px] uppercase tracking-wider font-bold">
          Skip setup
        </button>
      </header>

      {/* Progress */}
      <div className="px-6 py-4 bg-white border-b border-[#e8e6e0]">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] text-[#65625a] uppercase tracking-wider font-bold">Step {step} of 3</span>
            <span className="text-[10px] text-[#65625a] uppercase tracking-wider font-bold">{Math.round((step / 3) * 100)}%</span>
          </div>
          <div className="h-1 bg-[#f1edec] rounded-full overflow-hidden">
            <div className="h-full bg-[#000] rounded-full transition-all duration-500" style={{ width: `${(step / 3) * 100}%` }}></div>
          </div>
        </div>
      </div>

      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-2xl animate-in fade-in slide-in-from-right-4 duration-500">
          {step === 1 && (
            <div className="space-y-10">
              <div className="text-center">
                <div className="w-16 h-16 bg-[#f1edec] rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <span className="material-symbols-outlined text-[28px] text-[#1a1916]" style={{ fontVariationSettings: "'FILL' 1" }}>flag</span>
                </div>
                <h1 className="font-serif text-4xl mb-3" style={{ fontFamily: 'Newsreader, serif', fontWeight: 400 }}>What are your career goals?</h1>
                <p className="text-[15px] text-[#65625a] max-w-md mx-auto">Help us understand your direction so we can evaluate offers against what matters most to you.</p>
              </div>

              <div className="space-y-3">
                {goals.map((g) => (
                  <div
                    key={g.id}
                    onClick={() => setGoal(g.id)}
                    className={`border rounded-xl p-5 cursor-pointer transition-all hover:shadow-md ${
                      goal === g.id ? 'border-[#000] bg-[#f7f3f1]' : 'border-[#e8e6e0] bg-white'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 bg-[#f1edec] rounded-lg flex items-center justify-center flex-shrink-0">
                        <span className="material-symbols-outlined text-[#494740]">{g.icon}</span>
                      </div>
                      <div className="flex-1">
                        <h3 className="text-[15px] font-medium text-[#1c1b1b] mb-1">{g.label}</h3>
                        <p className="text-[13px] text-[#65625a]">{g.desc}</p>
                      </div>
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                        goal === g.id ? 'border-[#000]' : 'border-[#e8e6e0]'
                      }`}>
                        {goal === g.id && <div className="w-2.5 h-2.5 rounded-full bg-[#000]"></div>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-10">
              <div className="text-center">
                <div className="w-16 h-16 bg-[#f1edec] rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <span className="material-symbols-outlined text-[28px] text-[#1a1916]" style={{ fontVariationSettings: "'FILL' 1" }}>person</span>
                </div>
                <h1 className="font-serif text-4xl mb-3" style={{ fontFamily: 'Newsreader, serif', fontWeight: 400 }}>Tell us about yourself</h1>
                <p className="text-[15px] text-[#65625a] max-w-md mx-auto">This information helps the AI neural engine map your experience to the right opportunities.</p>
              </div>

              <div className="space-y-6 bg-white border border-[#e8e6e0] p-8 rounded-xl">
                <div>
                  <label className="text-[11px] font-bold tracking-widest uppercase text-[#494740] mb-2 block">Full Name</label>
                  <input type="text" className="w-full bg-[#fafaf8] border border-[#e8e6e0] px-4 py-3 text-[14px] rounded-lg focus:border-[#000] outline-none" placeholder="e.g. Alex Vance" />
                </div>
                <div>
                  <label className="text-[11px] font-bold tracking-widest uppercase text-[#494740] mb-2 block">Current Location</label>
                  <input type="text" className="w-full bg-[#fafaf8] border border-[#e8e6e0] px-4 py-3 text-[14px] rounded-lg focus:border-[#000] outline-none" placeholder="e.g. London, UK" />
                </div>
                <div>
                  <label className="text-[11px] font-bold tracking-widest uppercase text-[#494740] mb-2 block">LinkedIn URL</label>
                  <input type="text" className="w-full bg-[#fafaf8] border border-[#e8e6e0] px-4 py-3 text-[14px] rounded-lg focus:border-[#000] outline-none" placeholder="linkedin.com/in/..." />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-10">
              <div className="text-center">
                <div className="w-16 h-16 bg-[#f1edec] rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <span className="material-symbols-outlined text-[28px] text-[#1a1916]" style={{ fontVariationSettings: "'FILL' 1" }}>upload_file</span>
                </div>
                <h1 className="font-serif text-4xl mb-3" style={{ fontFamily: 'Newsreader, serif', fontWeight: 400 }}>Import your history</h1>
                <p className="text-[15px] text-[#65625a] max-w-md mx-auto">The neural mapping engine works best with a baseline profile. Paste your current CV or summary below.</p>
              </div>

              <div className="bg-white border border-[#e8e6e0] p-8 rounded-xl space-y-4">
                 <textarea
                  className="w-full bg-[#fafaf8] border border-[#e8e6e0] p-6 text-[13px] leading-relaxed rounded-lg focus:border-[#000] outline-none min-h-[300px] resize-none"
                  placeholder="Paste your CV text here..."
                />
                <div className="text-center text-[11px] text-[#9a978f] uppercase tracking-widest">Or upload PDF (Max 5MB)</div>
                <button className="w-full py-4 border-2 border-dashed border-[#e8e6e0] rounded-lg text-[#65625a] hover:border-[#000] hover:text-[#000] transition-colors font-medium">
                  SELECT PDF FILE
                </button>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-12 pt-8 border-t border-[#e8e6e0]">
            <button
              onClick={() => step > 1 && setStep(step - 1)}
              disabled={step === 1}
              className="flex items-center gap-2 text-[#65625a] hover:text-[#000] disabled:opacity-30 transition-colors uppercase text-[11px] font-bold tracking-widest"
            >
              <span className="material-symbols-outlined text-[18px]">arrow_back</span>
              Back
            </button>
            <button
              onClick={handleNext}
              className="bg-[#000] text-white px-10 py-3.5 rounded-full text-[11px] font-bold uppercase tracking-widest hover:opacity-90 transition-opacity flex items-center gap-2"
            >
              {step === 3 ? 'Finish' : 'Continue'}
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
