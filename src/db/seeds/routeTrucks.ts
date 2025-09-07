import { db } from '@/db';
import { routeTrucks } from '@/db/schema';

async function main() {
    const sampleRouteTrucks = [
        // Route 1 - Metropolitan Hub Route (3 trucks)
        {
            routeId: 1,
            truckId: 1,
            createdAt: new Date('2024-01-15T08:00:00Z').toISOString(),
        },
        {
            routeId: 1,
            truckId: 3,
            createdAt: new Date('2024-01-15T08:15:00Z').toISOString(),
        },
        {
            routeId: 1,
            truckId: 7,
            createdAt: new Date('2024-01-15T08:30:00Z').toISOString(),
        },

        // Route 2 - Northern Distribution Route (4 trucks)
        {
            routeId: 2,
            truckId: 2,
            createdAt: new Date('2024-01-16T09:00:00Z').toISOString(),
        },
        {
            routeId: 2,
            truckId: 5,
            createdAt: new Date('2024-01-16T09:15:00Z').toISOString(),
        },
        {
            routeId: 2,
            truckId: 8,
            createdAt: new Date('2024-01-16T09:30:00Z').toISOString(),
        },
        {
            routeId: 2,
            truckId: 10,
            createdAt: new Date('2024-01-16T09:45:00Z').toISOString(),
        },

        // Route 3 - Southern Express Route (3 trucks)
        {
            routeId: 3,
            truckId: 4,
            createdAt: new Date('2024-01-17T10:00:00Z').toISOString(),
        },
        {
            routeId: 3,
            truckId: 6,
            createdAt: new Date('2024-01-17T10:20:00Z').toISOString(),
        },
        {
            routeId: 3,
            truckId: 9,
            createdAt: new Date('2024-01-17T10:40:00Z').toISOString(),
        },

        // Route 4 - Eastern Corridor Route (2 trucks)
        {
            routeId: 4,
            truckId: 1,
            createdAt: new Date('2024-01-18T11:00:00Z').toISOString(),
        },
        {
            routeId: 4,
            truckId: 5,
            createdAt: new Date('2024-01-18T11:30:00Z').toISOString(),
        },

        // Route 5 - Western Coastal Route (4 trucks)
        {
            routeId: 5,
            truckId: 2,
            createdAt: new Date('2024-01-19T12:00:00Z').toISOString(),
        },
        {
            routeId: 5,
            truckId: 3,
            createdAt: new Date('2024-01-19T12:15:00Z').toISOString(),
        },
        {
            routeId: 5,
            truckId: 6,
            createdAt: new Date('2024-01-19T12:30:00Z').toISOString(),
        },
        {
            routeId: 5,
            truckId: 8,
            createdAt: new Date('2024-01-19T12:45:00Z').toISOString(),
        },
    ];

    await db.insert(routeTrucks).values(sampleRouteTrucks);
    
    console.log('✅ Route-Truck associations seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});