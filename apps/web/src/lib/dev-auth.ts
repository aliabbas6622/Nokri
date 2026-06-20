import { NextRequest, NextResponse } from 'next/server';

export async function getDevUser(request: NextRequest) {
  const devBypass = request.cookies.get('__nokri_dev_bypass')?.value === 'true';
  
  if (devBypass) {
    return {
      id: '00000000-0000-0000-0000-000000000000',
      email: 'dev@nokri.local',
    };
  }
  
  return null;
}
