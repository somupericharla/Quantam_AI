import { NextRequest } from 'next/server';
import { getDb } from '@/db/mongo';
import bcrypt from 'bcryptjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const { name, email, password } = await req.json();
    if (!name || !email || !password) {
      return new Response(JSON.stringify({ error: 'name, email, password required' }), { status: 400 });
    }

    const db = await getDb();
    const users = db.collection('users');

    // Ensure unique index on email
    try { await users.createIndex({ email: 1 }, { unique: true }); } catch {}

    const existing = await users.findOne({ email: String(email).toLowerCase() });
    if (existing) {
      return new Response(JSON.stringify({ error: 'Email already registered' }), { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const now = new Date().toISOString();
    const doc = {
      name,
      email: String(email).toLowerCase(),
      passwordHash,
      createdAt: now,
      updatedAt: now,
    };
    const result = await users.insertOne(doc);

    return new Response(JSON.stringify({ id: result.insertedId, email: doc.email, name: doc.name }), { status: 201 });
  } catch (err) {
    console.error('Signup error:', err);
    return new Response(JSON.stringify({ error: 'Signup failed' }), { status: 500 });
  }
}


