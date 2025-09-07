import { db } from '@/db';
import { routes } from '@/db/schema';

async function main() {
    const currentTime = new Date().toISOString();
    
    const sampleRoutes = [
        {
            routeName: 'North District Route',
            totalDistance: 125.5,
            totalTime: 180,
            totalLoad: 75.2,
            isQuantumOptimized: true,
            savingsDistance: 18.3,
            savingsTime: 35,
            status: 'active',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            routeName: 'Harbor Express',
            totalDistance: 89.7,
            totalTime: 120,
            totalLoad: 52.8,
            isQuantumOptimized: false,
            savingsDistance: null,
            savingsTime: null,
            status: 'completed',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            routeName: 'Mountain Pass',
            totalDistance: 267.3,
            totalTime: 420,
            totalLoad: 98.5,
            isQuantumOptimized: true,
            savingsDistance: 23.7,
            savingsTime: 55,
            status: 'active',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            routeName: 'Coastal Highway Loop',
            totalDistance: 156.8,
            totalTime: 240,
            totalLoad: 34.9,
            isQuantumOptimized: true,
            savingsDistance: 12.4,
            savingsTime: 28,
            status: 'completed',
            createdAt: currentTime,
            updatedAt: currentTime,
        },
        {
            routeName: 'Central Valley Express',
            totalDistance: 203.2,
            totalTime: 300,
            totalLoad: 67.3,
            isQuantumOptimized: false,
            savingsDistance: null,
            savingsTime: null,
            status: 'cancelled',
            createdAt: currentTime,
            updatedAt: currentTime,
        }
    ];

    await db.insert(routes).values(sampleRoutes);
    
    console.log('✅ Routes seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});