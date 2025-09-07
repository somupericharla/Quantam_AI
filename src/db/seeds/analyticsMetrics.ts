import { db } from '@/db';
import { analyticsMetrics } from '@/db/schema';

async function main() {
    const currentDate = new Date();
    const analyticsData = [];

    for (let i = 29; i >= 0; i--) {
        const date = new Date(currentDate);
        date.setDate(date.getDate() - i);
        const formattedDate = date.toISOString().split('T')[0];

        // Create improvement trends over time (earlier days have lower values)
        const trendFactor = (30 - i) / 30; // 0.033 to 1.0
        const randomVariation = 0.8 + (Math.random() * 0.4); // 0.8 to 1.2

        const quantumSavings = Math.round((10 + (25 * trendFactor) * randomVariation) * 10) / 10;
        const classicalSavings = Math.round((5 + (20 * trendFactor) * randomVariation) * 10) / 10;
        const fuelEfficiency = Math.round((65 + (30 * trendFactor) * randomVariation) * 10) / 10;
        const costSavings = Math.round((500 + (4500 * trendFactor) * randomVariation) * 100) / 100;
        const distanceOptimization = Math.round((15 + (25 * trendFactor) * randomVariation) * 10) / 10;
        const capacityUtilization = Math.round((70 + (25 * trendFactor) * randomVariation) * 10) / 10;

        analyticsData.push({
            date: formattedDate,
            quantumSavings: Math.min(35, Math.max(10, quantumSavings)),
            classicalSavings: Math.min(25, Math.max(5, classicalSavings)),
            fuelEfficiency: Math.min(95, Math.max(65, fuelEfficiency)),
            costSavings: Math.min(5000, Math.max(500, costSavings)),
            distanceOptimization: Math.min(40, Math.max(15, distanceOptimization)),
            capacityUtilization: Math.min(95, Math.max(70, capacityUtilization)),
            createdAt: new Date().toISOString(),
        });
    }

    await db.insert(analyticsMetrics).values(analyticsData);
    
    console.log('✅ Analytics metrics seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});