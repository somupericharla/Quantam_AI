import { NextRequest } from 'next/server';
import { getDb } from '@/db/mongo';

type TruckPlan = {
  route: string[];
  steps: Array<{ step: number; action: string; from: string; to: string; notes: string | null }>;
  constraints: unknown;
  summary: unknown;
};

export async function POST(req: NextRequest) {
  // Simple protection: require admin token header to match env
  const required = process.env.ADMIN_RESET_TOKEN;
  const provided = req.headers.get('x-admin-token') || req.headers.get('X-Admin-Token');
  if (required && provided !== required) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    const payload = await req.json();
    if (!payload || typeof payload !== 'object') {
      return new Response(JSON.stringify({ error: 'Invalid JSON body' }), { status: 400 });
    }

    const db = await getDb();
    // Drop or clear known collections (ignore errors if not present)
    const collections = [
      'route_trucks',
      'pickup_locations',
      'shipment_orders',
      'routes',
      'truck_routes',
      'geocoded_locations',
      'analytics_metrics',
      'performance_insights',
      'trucks',
      'truck_plans',
    ];
    for (const name of collections) {
      const exists = (await db.listCollections({ name }).toArray()).length > 0;
      if (exists) {
        await db.collection(name).deleteMany({});
      }
    }

    // Store ONLY the provided beta_parser output into truck_plans
    const now = new Date().toISOString();
    const entries = Object.entries(payload as Record<string, TruckPlan>);
    for (const [truckKey, plan] of entries) {
      if (!plan || !Array.isArray(plan.route) || !Array.isArray(plan.steps)) {
        continue;
      }
      await db.collection('truck_plans').insertOne({
        truckKey,
        route: plan.route,
        steps: plan.steps,
        constraints: plan.constraints ?? {},
        summary: plan.summary ?? {},
        createdAt: now,
        updatedAt: now,
      });
    }

    return new Response(JSON.stringify({ success: true, inserted: entries.length }), { status: 201 });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Reset failed' }), { status: 500 });
  }
}



