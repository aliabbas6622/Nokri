'use client';

import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function SignOutButton() {
  const router = useRouter();

  async function handleSignOut() {
    // Clear dev bypass cookie if present
    document.cookie = '__nokri_dev_bypass=; path=/; max-age=0';

    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace('/login');
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      className="text-[10px] uppercase tracking-[0.15em] text-[#6b6860] rounded hover:text-[#1a1916] hover:border-[1px] hover:border-[#1a1916] text-left transition-all duration-200"
    >
      Sign out
    </button>
  );
}
