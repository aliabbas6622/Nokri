'use client';

import { useState } from 'react';

export default function SettingsPage() {
  const [tier, setProfileTier] = useState('free');
  const [notifications, setNotifications] = useState({
    email_alerts: true,
    browser_push: false,
    weekly_digest: true
  });

  return (
    <div className="min-h-screen bg-[#fafaf8]">
      {/* Header */}
      <header className="bg-[#fafaf8] text-[#1a1916] flex justify-between items-center w-full px-6 h-16 sticky top-0 z-50 border-b border-[#e8e6e0]">
        <div className="flex items-center gap-4">
          <a href="/dashboard" className="material-symbols-outlined text-[#1a1916] cursor-pointer">arrow_back</a>
          <span className="font-serif text-xl font-black text-[#1a1916]">Nokri</span>
        </div>
      </header>

      <main className="max-w-[800px] mx-auto px-6 py-12 flex flex-col gap-12">
        <header>
          <p className="text-[11px] tracking-[0.1em] uppercase text-[#494740] mb-2">Account Control</p>
          <h1 className="font-serif text-[42px] leading-tight" style={{ fontFamily: 'Newsreader, serif', fontWeight: 400 }}>Settings</h1>
        </header>

        {/* Subscription Tier */}
        <section className="bg-white border border-[#e8e6e0] p-8 rounded-lg">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="text-[17px] font-medium text-[#1c1b1b] mb-1">Subscription Plan</h3>
              <p className="text-[13px] text-[#65625a]">Manage your access level and AI capabilities.</p>
            </div>
            <span className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase ${
              tier === 'pro' ? 'bg-[#000] text-white' : 'bg-[#f7f3f1] text-[#494740]'
            }`}>
              {tier} TIER
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className={`p-6 border rounded-lg transition-all cursor-pointer ${tier === 'free' ? 'border-[#000] bg-[#fafaf8]' : 'border-[#e8e6e0] hover:border-[#cbc6bd]'}`} onClick={() => setProfileTier('free')}>
              <h4 className="text-[14px] font-bold mb-2 uppercase tracking-wide">Free</h4>
              <ul className="text-[12px] text-[#65625a] space-y-2 mb-6">
                <li className="flex items-center gap-2"><span className="material-symbols-outlined text-[14px]">check</span> 20 discovery leads/mo</li>
                <li className="flex items-center gap-2"><span className="material-symbols-outlined text-[14px]">check</span> Basic CV tailoring</li>
                <li className="flex items-center gap-2"><span className="material-symbols-outlined text-[14px]">check</span> Gemini 2.0 Flash</li>
              </ul>
              <button className="w-full py-2 border border-[#e8e6e0] text-[10px] font-bold uppercase tracking-widest disabled:opacity-50" disabled={tier === 'free'}>
                {tier === 'free' ? 'Current Plan' : 'Downgrade'}
              </button>
            </div>
            <div className={`p-6 border rounded-lg transition-all cursor-pointer relative overflow-hidden ${tier === 'pro' ? 'border-[#000] bg-[#fafaf8]' : 'border-[#e8e6e0] hover:border-[#cbc6bd]'}`} onClick={() => setProfileTier('pro')}>
              <div className="absolute top-0 right-0 bg-[#000] text-white text-[8px] font-bold px-2 py-1 uppercase tracking-tighter">Recommended</div>
              <h4 className="text-[14px] font-bold mb-2 uppercase tracking-wide">Pro</h4>
              <ul className="text-[12px] text-[#65625a] space-y-2 mb-6">
                <li className="flex items-center gap-2"><span className="material-symbols-outlined text-[14px]">check</span> Unlimited discovery</li>
                <li className="flex items-center gap-2"><span className="material-symbols-outlined text-[14px]">check</span> Advanced alignment reports</li>
                <li className="flex items-center gap-2"><span className="material-symbols-outlined text-[14px]">check</span> Gemini 1.5 Pro routing</li>
              </ul>
              <button className="w-full py-2 bg-[#000] text-white text-[10px] font-bold uppercase tracking-widest hover:bg-[#333] transition-colors">
                {tier === 'pro' ? 'Current Plan' : 'Upgrade to Pro'}
              </button>
            </div>
          </div>
        </section>

        {/* Preferences */}
        <section className="space-y-6">
          <h3 className="text-[11px] tracking-[0.1em] uppercase text-[#494740] font-bold border-b border-[#e8e6e0] pb-2">Preferences</h3>
          <div className="divide-y divide-[#e8e6e0]">
            <div className="py-4 flex justify-between items-center">
              <div>
                <h4 className="text-[14px] font-medium text-[#1c1b1b]">Email Notifications</h4>
                <p className="text-[12px] text-[#65625a]">Receive alerts when new high-alignment jobs are found.</p>
              </div>
              <button
                onClick={() => setNotifications({...notifications, email_alerts: !notifications.email_alerts})}
                className={`w-10 h-5 rounded-full transition-colors relative ${notifications.email_alerts ? 'bg-[#000]' : 'bg-[#e8e6e0]'}`}
              >
                <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${notifications.email_alerts ? 'left-6' : 'left-1'}`}></div>
              </button>
            </div>
            <div className="py-4 flex justify-between items-center">
              <div>
                <h4 className="text-[14px] font-medium text-[#1c1b1b]">Weekly Career Digest</h4>
                <p className="text-[12px] text-[#65625a]">Summary of your search velocity and market trends.</p>
              </div>
              <button
                onClick={() => setNotifications({...notifications, weekly_digest: !notifications.weekly_digest})}
                className={`w-10 h-5 rounded-full transition-colors relative ${notifications.weekly_digest ? 'bg-[#000]' : 'bg-[#e8e6e0]'}`}
              >
                <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${notifications.weekly_digest ? 'left-6' : 'left-1'}`}></div>
              </button>
            </div>
          </div>
        </section>

        {/* Danger Zone */}
        <section className="mt-12 pt-12 border-t border-[#e8e6e0]">
          <h3 className="text-[11px] tracking-[0.1em] uppercase text-[#ba1a1a] font-bold mb-4">Danger Zone</h3>
          <div className="bg-[#fffdfc] border border-[#ffdad6] p-6 rounded-lg flex justify-between items-center">
            <div>
              <h4 className="text-[14px] font-medium text-[#1c1b1b]">Delete Account</h4>
              <p className="text-[12px] text-[#65625a]">Permanently remove your profile and all application data.</p>
            </div>
            <button className="px-4 py-2 border border-[#ba1a1a] text-[#ba1a1a] text-[10px] font-bold uppercase tracking-widest hover:bg-[#ffdad6] transition-colors">
              Delete Account
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
