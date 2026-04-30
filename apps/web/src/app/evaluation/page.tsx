'use client';

export default function EvaluationPage() {
  return (
    <div className="min-h-screen bg-[#f9f9f9] text-[#1a1a1a] font-sans flex flex-col">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md flex justify-between items-center w-full px-8 h-20 sticky top-0 z-50 border-b border-[#e2e2e2]">
        <div className="flex items-center gap-6">
          <a href="/dashboard" className="material-symbols-outlined cursor-pointer hover:bg-zinc-100 p-2 rounded-full transition-colors text-black no-underline">arrow_back</a>
          <span className="font-serif text-2xl font-black tracking-tight">Nokri</span>
        </div>
        <div className="h-10 w-10 rounded-full overflow-hidden border-2 border-white shadow-sm ring-1 ring-zinc-200">
          <img alt="User" src="https://lh3.googleusercontent.com/aida-public/AB6AXuD49fzm7fPtICq7YkbQc-gIMo5oudVyYwtRSJj-8ez5qnDdT0lR-z07PjXfq9VBi1zphQNQOE24hHYugiaEN1uJNXT8Ws_hwnPVmBjV7CVlDYtwM-lfTFutOh3NRtI49VORmE3xk_fzHckR4-Q1UghvfkVmOinlBB0ckV02Ww6B0EkPlGkiwNpk6WNM1tbWxzrNCCiW-KZWMg7eRbFBS8J7WJtNYqpnYdp_smz8I2lLFboQRbpBF4QFoK5vePiw5jKKeITCd4PF" />
        </div>
      </header>

      <main className="flex-grow max-w-[1024px] mx-auto w-full px-8 py-12 flex flex-col gap-10">
        {/* Job Header */}
        <section className="bg-white p-8 rounded-[1.5rem] border border-[#e2e2e2] shadow-sm flex flex-col md:flex-row items-center md:items-end justify-between gap-6">
          <div className="flex items-center gap-6 w-full">
            <div className="p-4 bg-zinc-50 border border-zinc-100 rounded-2xl flex items-center justify-center w-20 h-20 shadow-inner">
              <img alt="Linear Logo" className="w-full h-full object-contain" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDWPtT_9vrMnR7_irDgTgP1Fdg5enU53hk209-Br_5SyxlJcCbgKLTVt0jFYNxNj8ynAb5BaG37z2Ai8o7zSeI6WLpql4JEJAIbWYJEP-53qCan8JXezJgdhraNU0d4lUPlukvXmSsb9Fw_tjri_7RGBtA-s6WFLWw_Ck50qdtsQHjs6G1kbXmLlrvt6TgihnRG8M3ZPyqwtDKs5t6njG4_113m4qEYxfZiO0zTXnneNsRpfuN74A0Hk29IwliEIllTE6yvorg6" />
            </div>
            <div className="flex flex-col gap-1">
              <h1 className="font-serif text-4xl leading-tight font-medium tracking-tight">Senior Product Designer</h1>
              <div className="flex items-center gap-2">
                <span className="text-base text-zinc-500 font-medium">Linear</span>
                <span className="text-zinc-300">•</span>
                <span className="text-sm text-zinc-400">San Francisco, CA (Remote)</span>
              </div>
            </div>
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <button className="flex-1 md:flex-none px-6 py-3 bg-zinc-100 hover:bg-zinc-200 text-black font-bold text-xs uppercase tracking-widest rounded-full transition-all">Report</button>
            <button className="flex-1 md:flex-none px-6 py-3 bg-black hover:bg-zinc-800 text-white font-bold text-xs uppercase tracking-widest rounded-full shadow-lg transition-all">Apply</button>
          </div>
        </section>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Overall Grade */}
          <div className="bg-white border border-[#e2e2e2] p-10 rounded-[1.5rem] shadow-sm flex flex-col items-center justify-center relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 to-cyan-400"></div>
            <span className="text-[10px] font-bold tracking-[0.2em] text-zinc-400 mb-6 uppercase">Intelligence Grade</span>
            <div className="relative">
              <div className="font-serif text-[120px] font-black leading-none tracking-tighter text-black group-hover:scale-105 transition-transform">A-</div>
              <div className="absolute -top-1 -right-3">
                <span className="flex h-5 w-5 rounded-full bg-emerald-500 border-4 border-white shadow-sm animate-pulse"></span>
              </div>
            </div>
            <div className="mt-8 flex flex-col items-center gap-3">
              <span className="px-4 py-1.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold tracking-[0.1em] rounded-full uppercase border border-emerald-100">Top 5% Match</span>
            </div>
          </div>

          {/* Role Dimensions */}
          <div className="md:col-span-2 bg-white border border-[#e2e2e2] rounded-[1.5rem] shadow-sm overflow-hidden flex flex-col">
            <div className="p-6 border-b border-[#f0f0f0] bg-zinc-50/50 flex justify-between items-center">
              <h3 className="text-sm font-bold flex items-center gap-2 uppercase tracking-widest text-zinc-500">
                <span className="material-symbols-outlined text-lg text-black">analytics</span>
                Market Alignment
              </h3>
            </div>
            <div className="flex-grow grid grid-cols-1 divide-y divide-zinc-100">
              {[
                { label: 'Compensation', weight: 25, score: 9.2, icon: 'payments' },
                { label: 'Growth Velocity', weight: 20, score: 8.5, icon: 'trending_up' },
                { label: 'WLB Index', weight: 15, score: 7.8, icon: 'balance' },
                { label: 'Equity Potential', weight: 15, score: 9.0, icon: 'verified' },
                { label: 'Cultural Fit', weight: 10, score: 8.2, icon: 'groups' },
              ].map((dim) => (
                <div key={dim.label} className="p-5 flex items-center justify-between hover:bg-zinc-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-zinc-100 flex items-center justify-center">
                      <span className="material-symbols-outlined text-[20px] text-zinc-600">{dim.icon}</span>
                    </div>
                    <div>
                      <p className="text-sm font-bold tracking-tight">{dim.label}</p>
                      <p className="text-[10px] text-zinc-400 uppercase font-bold tracking-widest">Weight: {dim.weight}%</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="w-32 h-2 bg-zinc-100 rounded-full overflow-hidden hidden sm:block">
                      <div className="h-full bg-black rounded-full" style={{ width: `${dim.score * 10}%` }}></div>
                    </div>
                    <span className="text-base font-black tabular-nums min-w-[2rem] text-right">{dim.score}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* AI Verdict */}
        <div className="bg-zinc-900 p-10 rounded-[2rem] text-white shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-10 opacity-10">
             <span className="material-symbols-outlined text-[120px]" style={{ fontVariationSettings: "'FILL' 1" }}>bolt</span>
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-8">
              <div className="bg-zinc-800 p-2 rounded-lg">
                <span className="material-symbols-outlined text-zinc-400 text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
              </div>
              <h3 className="text-[11px] font-bold tracking-[0.2em] text-zinc-400 uppercase">Neural Intelligence Verdict</h3>
            </div>
            <p className="text-2xl leading-relaxed font-serif italic text-zinc-200">
              &quot;This role represents a Tier-1 opportunity. Linear&apos;s trajectory and the high compensation weighting make it a primary target for wealth building. While the work-life balance scores moderately lower than legacy tech, the craft-centered culture and equity upside provide significant long-term leverage.&quot;
            </p>
            <div className="mt-12 pt-8 border-t border-zinc-800 flex items-center justify-between">
              <div className="flex flex-col gap-1">
                 <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Confidence Score</span>
                 <div className="flex items-center gap-2">
                    <div className="w-24 h-1.5 bg-zinc-800 rounded-full">
                       <div className="h-full bg-emerald-400 w-[94%] rounded-full shadow-[0_0_8px_rgba(52,211,153,0.4)]"></div>
                    </div>
                    <span className="text-sm font-bold text-emerald-400">94%</span>
                 </div>
              </div>
              <button className="px-8 py-3 bg-white text-black font-bold text-xs uppercase tracking-widest rounded-full hover:scale-105 active:scale-95 transition-all shadow-lg">Save Assessment</button>
            </div>
          </div>
        </div>
      </main>

      {/* Floating Navigation */}
      <nav className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-xl border border-zinc-200 shadow-2xl rounded-full h-16 flex items-center justify-around px-8 gap-10 z-50">
        <a href="/dashboard" className="flex flex-col items-center gap-1 text-zinc-400 hover:text-black transition-colors">
          <span className="material-symbols-outlined">dashboard</span>
        </a>
        <a href="/evaluation" className="flex flex-col items-center gap-1 text-black font-bold">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>analytics</span>
        </a>
        <a href="/cv-lab" className="flex flex-col items-center gap-1 text-zinc-400 hover:text-black transition-colors">
          <span className="material-symbols-outlined">edit_note</span>
        </a>
        <a href="/tracker" className="flex flex-col items-center gap-1 text-zinc-400 hover:text-black transition-colors">
          <span className="material-symbols-outlined">assignment</span>
        </a>
      </nav>
    </div>
  );
}
