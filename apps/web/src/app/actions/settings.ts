'use server';

import { PrismaClient } from '@prisma/client';
import { revalidatePath } from 'next/cache';

const prisma = new PrismaClient();

export async function updateTier(tier: 'free' | 'pro') {
  try {
    const userId = 'demo-user-id'; // In reality, from auth session

    const updated = await prisma.user.update({
      where: { id: userId },
      data: { tier },
    });

    revalidatePath('/settings');
    return { success: true, user: updated };
  } catch (error) {
    console.error('Failed to update tier:', error);
    return { success: false, error: 'Internal Server Error' };
  }
}
