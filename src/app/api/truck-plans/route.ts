import { NextRequest } from 'next/server';
import { getDb } from '@/db/mongo';

type TruckPlan = {
  route: string[];
  steps: Array<{ step: number; action: string; from: string; to: string; notes: string | null }>;
  constraints: unknown;
  summary: unknown;
};

// POST expects the entire object like the sample: { "Truck 1": { ... }, "Truck 2": { ... } }
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body || typeof body !== 'object') {
      return new Response(JSON.stringify({ error: 'Invalid body' }), { status: 400 });
    }
    const entries = Object.entries(body as Record<string, TruckPlan>);
    if (entries.length === 0) {
      return new Response(JSON.stringify({ error: 'No truck entries' }), { status: 400 });
    }

    const db = await getDb();
    const col = db.collection('truck_plans');
    const now = new Date().toISOString();

    for (const [truckKey, plan] of entries) {
      if (!plan || !Array.isArray(plan.route) || !Array.isArray(plan.steps)) continue;
      await col.updateOne(
        { truckKey },
        {
          $set: {
            truckKey,
            route: plan.route,
            steps: plan.steps,
            constraints: plan.constraints ?? {},
            summary: plan.summary ?? {},
            updatedAt: now,
          },
          $setOnInsert: { createdAt: now },
        },
        { upsert: true }
      );
    }

    return new Response(JSON.stringify({ success: true }), { status: 201 });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Failed to store truck plans' }), { status: 500 });
  }
}

// GET returns all stored plans keyed by truckKey
export async function GET() {
  try {
    const db = await getDb();
    const col = db.collection('truck_plans');
    const docs = await col.find({}).toArray();
    const result: Record<string, TruckPlan> = {};
    for (const d of docs) {
      result[d.truckKey as string] = {
        route: d.route || [],
        steps: d.steps || [],
        constraints: d.constraints || {},
        summary: d.summary || {},
      };
    }
    return new Response(JSON.stringify(result), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Failed to fetch truck plans' }), { status: 500 });
  }
}


