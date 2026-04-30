'use server';

import { PrismaClient } from '@prisma/client';
import { revalidatePath } from 'next/cache';

const prisma = new PrismaClient();

export async function updateProfile(data: any) {
  try {
    // In a real app, we'd get the user ID from the session
    // const session = await getServerSession();
    // const userId = session.user.id;
    const userId = 1; // Demo user

    const updated = await prisma.userProfile.update({
      where: { id: userId },
      data: {
        full_name: data.full_name,
        summary: data.summary,
        skills: data.skills,
        location: data.location,
        // ... other fields
      },
    });

    revalidatePath('/profile');
    return { success: true, profile: updated };
  } catch (error) {
    console.error('Failed to update profile:', error);
    return { success: false, error: 'Internal Server Error' };
  }
}
