import { NextRequest } from 'next/server';
import { db } from '@/db';
import { truckRoutes, geocodedLocations } from '@/db/schema';
import { eq, and, inArray } from 'drizzle-orm';
import { geocodeLocation } from '@/lib/utils';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    // Body format: { truckId: number, locations: string[] }
    const { truckId, locations } = body as { truckId: number; locations: string[] };
    if (!truckId || !Array.isArray(locations) || locations.length === 0) {
      return new Response(JSON.stringify({ error: 'truckId and locations[] are required' }), { status: 400 });
    }

    const now = new Date().toISOString();

    // Insert ordered locations for the truck
    const rows = locations.map((name, index) => ({
      truckId,
      routeOrder: index + 1,
      locationName: name,
      createdAt: now,
      updatedAt: now,
    }));

    // Clear existing route for the truck
    await db.delete(truckRoutes).where(eq(truckRoutes.truckId, truckId));
    await db.insert(truckRoutes).values(rows);

    // Geocode unique locations not yet cached
    const uniqueNames = Array.from(new Set(locations));
    const existing = await db.select().from(geocodedLocations).where(inArray(geocodedLocations.locationName, uniqueNames));
    const existingSet = new Set(existing.map(r => r.locationName));
    const toGeocode = uniqueNames.filter(name => !existingSet.has(name));

    if (toGeocode.length > 0) {
      const geocodedInserts = [] as Array<{ locationName: string; latitude: number; longitude: number; createdAt: string; updatedAt: string }>;
      for (const name of toGeocode) {
        try {
          const { latitude, longitude } = await geocodeLocation(name);
          geocodedInserts.push({ locationName: name, latitude, longitude, createdAt: now, updatedAt: now });
        } catch (_) {
          // Skip failed geocodes; client can retry
        }
      }
      if (geocodedInserts.length) {
        await db.insert(geocodedLocations).values(geocodedInserts);
      }
    }

    // Optionally denormalize coordinates into truckRoutes rows if available
    const joined = await db
      .select()
      .from(truckRoutes)
      .where(eq(truckRoutes.truckId, truckId));

    for (const row of joined) {
      const geo = existing.find(g => g.locationName === row.locationName) ||
        (await db.select().from(geocodedLocations).where(eq(geocodedLocations.locationName, row.locationName))).at(0);
      if (geo && (row.latitude == null || row.longitude == null)) {
        await db.update(truckRoutes)
          .set({ latitude: geo.latitude, longitude: geo.longitude, updatedAt: now })
          .where(and(eq(truckRoutes.truckId, truckId), eq(truckRoutes.routeOrder, row.routeOrder)));
      }
    }

    return new Response(JSON.stringify({ success: true }), { status: 201 });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Failed to save truck route' }), { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const truckIdParam = searchParams.get('truckId');
    const truckId = truckIdParam ? Number(truckIdParam) : undefined;

    const rows = await db.select().from(truckRoutes).where(truckId ? eq(truckRoutes.truckId, truckId) : undefined).orderBy(truckRoutes.truckId, truckRoutes.routeOrder as any);

    // Group by truck and map to coordinates arrays
    const map = new Map<number, Array<{ lat: number; lng: number }>>();
    for (const row of rows) {
      if (!map.has(row.truckId!)) map.set(row.truckId!, []);
      const arr = map.get(row.truckId!)!;
      if (row.latitude != null && row.longitude != null) {
        arr.push({ lat: row.latitude, lng: row.longitude });
      }
    }

    const result = Array.from(map.entries()).map(([id, coordinates]) => ({ truckId: id, coordinates }));

    return new Response(JSON.stringify(result), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Failed to fetch truck routes' }), { status: 500 });
  }
}


