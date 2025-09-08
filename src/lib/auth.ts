// Drizzle has been removed; provide a minimal auth stub to keep the app running.
// Replace with your preferred auth provider later (e.g., NextAuth, Clerk) if needed.
import { NextRequest } from 'next/server';

export const auth = {
  api: {
    // Minimal stub; always returns no active session
    getSession: async () => ({ user: null })
  }
};

export async function getCurrentUser(request: NextRequest) {
  return null;
}
