'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import SignOutButton from '@/components/SignOutButton';

const navItems = [
  { name: 'Dashboard', icon: 'dashboard', href: '/dashboard' },
  { name: 'Discovery', icon: 'explore', href: '/search' },
  { name: 'CV Lab', icon: 'edit_note', href: '/cv-lab' },
  { name: 'Tracker', icon: 'assignment', href: '/tracker' },
];

const secondaryItems = [
  { name: 'Settings', icon: 'settings', href: '/settings' },
  { name: 'Help', icon: 'help_outline', href: '/help' },
];

export default function Sidebar() {
  const pathname = usePathname();

  if (pathname === '/login' || pathname.startsWith('/auth/')) {
    return null;
  }

  return (
    <aside className="hidden md:flex flex-col w-64 h-screen sticky top-0 bg-[#fafaf8] border-r border-[#e8e6e0] rounded-lg p-6 z-50">
      <div className="mb-12">
        <Link href="/" className="font-serif text-2xl font-black text-[#1a1916] tracking-tight">
          Nokri
        </Link>
        <p className="text-[10px] uppercase tracking-[0.2em] text-[#6b6860] mt-1">Automation Hub</p>
      </div>

      <nav className="flex-1 flex flex-col gap-8">
        <div className="flex flex-col gap-1">
          <p className="text-[10px] uppercase tracking-[0.15em] text-[#a19e95] mb-4 font-semibold">Core</p>
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 transition-all duration-200 group ${
                  isActive 
                    ? 'bg-[#1a1916] text-white shadow-sm' 
                    : 'text-[#494740] hover:bg-[#efede8] hover:text-[#1a1916]'
                }`}
              >
                <span className={`material-symbols-outlined text-[20px] ${isActive ? '' : 'text-[#615e56] group-hover:text-[#1a1916]'}`}>
                  {item.icon}
                </span>
                <span className="text-[14px] font-medium tracking-tight">{item.name}</span>
              </Link>
            );
          })}
        </div>

        <div className="flex flex-col gap-1">
          <p className="text-[10px] uppercase tracking-[0.15em] text-[#a19e95] mb-4 font-semibold">Support</p>
          {secondaryItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 transition-all duration-200 group ${
                  isActive 
                    ? 'bg-[#1a1916] text-white shadow-sm' 
                    : 'text-[#494740] hover:bg-[#efede8] hover:text-[#1a1916]'
                }`}
              >
                <span className={`material-symbols-outlined text-[20px] ${isActive ? '' : 'text-[#615e56] group-hover:text-[#1a1916]'}`}>
                  {item.icon}
                </span>
                <span className="text-[14px] font-medium tracking-tight">{item.name}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="mt-auto pt-6 border-t border-[#e8e6e0]">
        <div className="flex items-center gap-3 px-2">
          <div className="w-8 h-8 rounded-full bg-[#1a1916] text-white flex items-center justify-center font-serif text-xs font-bold uppercase">
            AA
          </div>
          <div className="flex flex-col overflow-hidden">
            <span className="text-[13px] font-bold text-[#1a1916] truncate">Ali Abbas</span>
            <SignOutButton />
          </div>
        </div>
      </div>
    </aside>
  );
}
