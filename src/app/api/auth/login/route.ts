import { NextRequest } from 'next/server';
import { getDb } from '@/db/mongo';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) {
      return new Response(JSON.stringify({ error: 'email and password required' }), { status: 400 });
    }

    const db = await getDb();
    const users = db.collection('users');
    const user = await users.findOne({ email: String(email).toLowerCase() });
    if (!user) {
      return new Response(JSON.stringify({ error: 'Invalid credentials' }), { status: 401 });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return new Response(JSON.stringify({ error: 'Invalid credentials' }), { status: 401 });
    }

    const secret = process.env.JWT_SECRET || 'dev-secret-change-me';
    const token = jwt.sign({ sub: String(user._id), email: user.email }, secret, { expiresIn: '7d' });

    return new Response(JSON.stringify({ token, user: { id: String(user._id), email: user.email, name: user.name } }), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Login failed' }), { status: 500 });
  }
}


