'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { discoverJobs } from '@/lib/api';

export default function TrackerPage() {
  const [loading, setLoading] = useState(true);
  const [trackingData, setTrackingData] = useState<any[]>([]);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLocation, setSearchLocation] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    fetchTracking();
  }, []);

  async function fetchTracking() {
    setLoading(true);
    const { data, error } = await supabase
      .from('application_tracking')
      .select('*, job_listings(*)');
    if (data) setTrackingData(data);
    setLoading(false);
  }

  const handleSearch = async () => {
    setIsSearching(true);
    try {
      await discoverJobs(searchQuery, searchLocation);
      await fetchTracking(); // Refresh
      setShowSearch(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSearching(false);
    }
  };

  const sections = [
    { label: 'Offer', color: 'bg-[#4ade80]', filter: (t: any) => t.status === 'Offer' },
    { label: 'Interview', color: 'bg-[#000]', filter: (t: any) => t.stage === 'Interview' },
    { label: 'Applied', color: 'bg-[#ebe7e6]', filter: (t: any) => t.status === 'Applied' && t.stage === 'Initial' },
  ];

  return (
    <div className="min-h-screen bg-[#fafaf8]">
      {/* Header */}
      <header className="bg-[#fafaf8] flex justify-between items-center w-full px-6 h-16 sticky top-0 z-50 border-b border-[#e8e6e0]">
        <div className="flex items-center gap-4">
          <span className="material-symbols-outlined cursor-pointer active:opacity-80">menu</span>
          <h1 className="font-serif text-xl font-black text-[#1a1916]">Nokri</h1>
        </div>
        <div className="w-8 h-8 rounded-full overflow-hidden border border-[#e8e6e0]">
          <img alt="User" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCghX-FfAnqxOx2V21TsfOm53iUggv5irLo63D-X9qG32Ahhjmb6fEICUyhByLpWQcN6Z3XuDmg854clpMkADhYjaQ54Baz7B08iAfAdjAIbwuEh0zyLI4GUi_tTAx1QNx4tGsLelJMSDwDJPkRaJKe0As95CoMaKbqRWmkO6B0Zscc8ZMK5ez4HHwntuh5UjsUuocembHrHdmzTsnXQkq-S522G0xAQWPdrTRhRPRVtP79qFuJ_BUbuE4E6x8wcxgKwQ0TkQIp" />
        </div>
      </header>

      <main className="max-w-[960px] mx-auto px-6 pt-8 pb-32">
        {/* Screen Header */}
        <div className="mb-10 flex justify-between items-end">
          <div>
            <h2 className="font-serif text-[62px] leading-tight mb-2" style={{ fontFamily: 'Newsreader, serif', fontWeight: 400 }}>Application Tracker</h2>
            <p className="text-[13px] text-[#494740] max-w-xs">Monitoring {trackingData.length} active job cycles.</p>
          </div>
          <button
            onClick={() => setShowSearch(true)}
            className="bg-[#000] text-white px-6 py-2 text-[11px] tracking-[0.1em] rounded uppercase"
          >
            Discover Jobs
          </button>
        </div>

        {/* Search Modal (Simple) */}
        {showSearch && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-6">
            <div className="bg-white p-8 w-full max-w-md space-y-4">
              <h3 className="font-serif text-2xl">Find New Opportunities</h3>
              <input
                className="w-full border p-3 text-sm"
                placeholder="Role (e.g. Software Engineer)"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
              <input
                className="w-full border p-3 text-sm"
                placeholder="Location (e.g. Remote)"
                value={searchLocation}
                onChange={e => setSearchLocation(e.target.value)}
              />
              <div className="flex gap-2 pt-4">
                <button
                  onClick={() => setShowSearch(false)}
                  className="flex-1 border py-2 text-[11px] tracking-widest uppercase"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSearch}
                  disabled={isSearching}
                  className="flex-1 bg-black text-white py-2 text-[11px] tracking-widest uppercase disabled:opacity-50"
                >
                  {isSearching ? 'Searching...' : 'Search'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Status Categories */}
        <div className="space-y-12">
          {sections.map(section => {
            const jobs = trackingData.filter(section.filter);
            return (
              <section key={section.label}>
                <div className="flex items-center gap-2 mb-4">
                  <span className={`w-2 h-2 rounded-full ${section.color}`}></span>
                  <h3 className="text-[11px] tracking-[0.1em] uppercase text-[#494740]">{section.label} · {jobs.length}</h3>
                </div>
                <div className="grid grid-cols-1 gap-1 bg-[#e8e6e0] border border-[#e8e6e0] overflow-hidden rounded">
                  {jobs.length > 0 ? jobs.map((t, i) => (
                    <div key={t.id} className="bg-white p-4 flex items-center justify-between group cursor-pointer hover:bg-[#fafaf8] transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-[#f1edec] flex items-center justify-center rounded">
                          <span className="material-symbols-outlined text-[#7a776f]">domain</span>
                        </div>
                        <div>
                          <h4 className="text-[15px] font-medium text-[#1c1b1b]">{t.job_listings?.title}</h4>
                          <p className="text-[13px] text-[#494740]">{t.job_listings?.company} · {new Date(t.created_at).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className="material-symbols-outlined text-[#494740] group-hover:translate-x-1 transition-transform">chevron_right</span>
                      </div>
                    </div>
                  )) : (
                    <div className="bg-white p-8 text-center text-[13px] text-[#494740]">No items in this stage.</div>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 w-full bg-[#fafaf8] border-t border-[#e8e6e0] h-16 flex items-center justify-around px-2 z-50 md:hidden">
        <a href="/dashboard" className="flex flex-col items-center gap-1 text-zinc-500">
          <span className="material-symbols-outlined">dashboard</span>
          <span className="text-[10px] uppercase tracking-[0.05em]">Dashboard</span>
        </a>
        <a href="/evaluation" className="flex flex-col items-center gap-1 text-zinc-500">
          <span className="material-symbols-outlined">analytics</span>
          <span className="text-[10px] uppercase tracking-[0.05em]">Evaluation</span>
        </a>
        <a href="/cv-lab" className="flex flex-col items-center gap-1 text-zinc-500">
          <span className="material-symbols-outlined">edit_note</span>
          <span className="text-[10px] uppercase tracking-[0.05em]">CV Lab</span>
        </a>
        <a href="/tracker" className="flex flex-col items-center gap-1 text-[#1a1916] font-bold">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>assignment</span>
          <span className="text-[10px] uppercase tracking-[0.05em]">Tracker</span>
        </a>
      </nav>
    </div>
  );
}
