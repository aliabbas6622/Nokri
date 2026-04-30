'use client';

import Link from 'next/link';

export default function EvaluationPage() {
  return (
    <div className="min-h-screen bg-[#fafaf8] text-[#1c1b1b] flex flex-col">
      {/* Header */}
      <header className="bg-[#fafaf8] flex justify-between items-center w-full px-6 h-16 sticky top-0 z-50 border-b border-[#e8e6e0]">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="material-symbols-outlined cursor-pointer active:opacity-80 text-[#1a1916]">arrow_back</Link>
          <span className="font-serif text-lg font-bold tracking-tight text-[#1a1916]">Nokri</span>
        </div>
        <Link href="/profile" className="h-8 w-8 rounded-full bg-[#ebe7e6] flex items-center justify-center overflow-hidden border border-[#e8e6e0]">
          <img alt="User" src="https://lh3.googleusercontent.com/aida-public/AB6AXuD49fzm7fPtICq7YkbQc-gIMo5oudVyYwtRSJj-8ez5qnDdT0lR-z07PjXfq9VBi1zphQNQOE24hHYugiaEN1uJNXT8Ws_hwnPVmBjV7CVlDYtwM-lfTFutOh3NRtI49VORmE3xk_fzHckR4-Q1UghvfkVmOinlBB0ckV02Ww6B0EkPlGkiwNpk6WNM1tbWxzrNCCiW-KZWMg7eRbFBS8J7WJtNYqpnYdp_smz8I2lLFboQRbpBF4QFoK5vePiw5jKKeITCd4PF" />
        </Link>
      </header>

      <main className="flex-grow max-w-[960px] mx-auto w-full p-6">
        {/* Job Header */}
        <section className="mb-10 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-4 mb-2">
            <div className="p-3 bg-white border border-[#e8e6e0] rounded-xl flex items-center justify-center w-14 h-14 shadow-sm">
              <img alt="Linear Logo" className="w-full h-full object-contain" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDWPtT_9vrMnR7_irDgTgP1Fdg5enU53hk209-Br_5SyxlJcCbgKLTVt0jFYNxNj8ynAb5BaG37z2Ai8o7zSeI6WLpql4JEJAIbWYJEP-53qCan8JXezJgdhraNU0d4lUPlukvXmSsb9Fw_tjri_7RGBtA-s6WFLWw_Ck50qdtsQHjs6G1kbXmLlrvt6TgihnRG8M3ZPyqwtDKs5t6njG4_113m4qEYxfZiO0zTXnneNsRpfuN74A0Hk29IwliEIllTE6yvorg6" />
            </div>
            <div>
              <h1 className="font-serif text-[42px] leading-none mb-1" style={{ fontFamily: 'Newsreader, serif', fontWeight: 400 }}>Senior Product Designer</h1>
              <p className="text-[15px] text-[#615e56] tracking-tight">Linear • San Francisco, CA (Remote)</p>
            </div>
          </div>
        </section>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 gap-1">
          {/* Overall Grade */}
          <div className="bg-white border border-[#e8e6e0] p-8 flex flex-col items-center justify-center mb-6">
            <span className="text-[11px] tracking-[0.1em] text-[#86837f] mb-4 uppercase">Overall Grade</span>
            <div className="relative">
              <div className="font-serif text-[120px] font-black leading-none tracking-tighter text-[#000]">A-</div>
              <div className="absolute -top-2 -right-4">
                <span className="flex h-3 w-3 rounded-full bg-[#4ade80]"></span>
              </div>
            </div>
            <div className="mt-6 flex gap-2">
              <span className="px-3 py-1 bg-[#f0ede6] text-[#494648] text-[10px] tracking-[0.1em] border border-[#cbc6bd] rounded-full">TOP 5% OF ROLES</span>
              <span className="px-3 py-1 bg-[#f0ede6] text-[#494648] text-[10px] tracking-[0.1em] border border-[#cbc6bd] rounded-full">HIGH GROWTH</span>
            </div>
          </div>

          {/* Role Dimensions */}
          <div className="bg-white border border-[#e8e6e0] overflow-hidden">
            <div className="p-6 border-b border-[#e8e6e0] bg-[#fafaf8]">
              <h3 className="text-[15px] font-medium flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px]">analytics</span>
                Role Dimensions
              </h3>
            </div>
            <div className="grid grid-cols-1">
              {[
                { label: 'Comp', weight: 25, score: 9.2, icon: 'payments' },
                { label: 'Growth', weight: 20, score: 8.5, icon: 'trending_up' },
                { label: 'WLB', weight: 15, score: 7.8, icon: 'balance' },
                { label: 'Equity', weight: 15, score: 9.0, icon: 'verified' },
                { label: 'Culture', weight: 10, score: 8.2, icon: 'groups' },
              ].map((dim, i) => (
                <div key={dim.label} className="p-4 flex items-center justify-between border-b border-[#e8e6e0] last:border-b-0 hover:bg-[#fafaf8] transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded bg-[#e7e2d8] flex items-center justify-center">
                      <span className="material-symbols-outlined text-[18px]">{dim.icon}</span>
                    </div>
                    <div>
                      <p className="text-[15px] font-medium">{dim.label}</p>
                      <p className="text-[11px] text-[#615e56] uppercase tracking-[0.05em]">Weight: {dim.weight}%</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[15px] font-medium">{dim.score}</p>
                    <div className="w-24 h-1 bg-[#ebe7e6] rounded-full mt-1">
                      <div className="h-full bg-[#000] rounded-full" style={{ width: `${dim.score * 10}%` }}></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Verdict */}
          <div className="mt-6 bg-[#1d1b18] p-8 text-white border border-[#000]">
            <div className="flex items-center gap-2 mb-4">
              <span className="material-symbols-outlined text-[#cac6c1]" style={{ fontVariationSettings: "'FILL' 1" }}>bolt</span>
              <h3 className="text-[11px] tracking-[0.1em] text-[#cac6c1] uppercase">AI Verdict</h3>
            </div>
            <p className="text-[17px] leading-relaxed text-[#cac6c1] italic">
              "This role represents a Tier-1 opportunity. Linear's trajectory and the high compensation weighting make it a primary target for wealth building. While the work-life balance scores moderately lower than legacy tech, the craft-centered culture and equity upside provide significant long-term leverage."
            </p>
            <div className="mt-6 pt-6 border-t border-[#484743] flex items-center justify-between">
              <span className="text-[10px] text-[#cac6c1] uppercase tracking-[0.05em]">Confidence Score</span>
              <span className="text-[15px] font-medium text-[#cac6c1]">94%</span>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3">
          <Link href="/cv-lab" className="bg-[#000] text-white py-4 px-6 text-[15px] font-medium flex items-center justify-center gap-2 transition-all active:opacity-80">
            Proceed to CV Lab
            <span className="material-symbols-outlined">arrow_forward</span>
          </Link>
          <button className="bg-transparent text-[#000] border border-[#000] py-4 px-6 text-[15px] font-medium flex items-center justify-center gap-2 transition-all hover:bg-[#fafaf8]">
            <span className="material-symbols-outlined">bookmark</span>
            Save Evaluation
          </button>
        </div>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 w-full bg-[#fafaf8] border-t border-[#e8e6e0] h-16 flex items-center justify-around px-2 z-50 md:hidden">
        <Link href="/dashboard" className="flex flex-col items-center gap-1 text-zinc-500">
          <span className="material-symbols-outlined">dashboard</span>
          <span className="text-[10px] uppercase tracking-[0.05em]">Dashboard</span>
        </Link>
        <Link href="/evaluation" className="flex flex-col items-center gap-1 text-[#1a1916] font-bold">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>analytics</span>
          <span className="text-[10px] uppercase tracking-[0.05em]">Evaluation</span>
        </Link>
        <Link href="/cv-lab" className="flex flex-col items-center gap-1 text-zinc-500">
          <span className="material-symbols-outlined">edit_note</span>
          <span className="text-[10px] uppercase tracking-[0.05em]">CV Lab</span>
        </Link>
        <Link href="/tracker" className="flex flex-col items-center gap-1 text-zinc-500">
          <span className="material-symbols-outlined">assignment</span>
          <span className="text-[10px] uppercase tracking-[0.05em]">Tracker</span>
        </Link>
      </nav>
    </div>
  );
}
