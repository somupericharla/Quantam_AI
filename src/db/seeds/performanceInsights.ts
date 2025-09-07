import { db } from '@/db';
import { performanceInsights } from '@/db/schema';

async function main() {
    const currentDate = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(currentDate.getDate() - 30);
    
    const sampleInsights = [
        {
            insightText: 'Quantum routing reduced fuel consumption by 23% this month compared to classical optimization methods',
            insightType: 'fuel',
            isPinned: true,
            dateGenerated: new Date(currentDate.getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
            createdAt: currentDate.toISOString(),
        },
        {
            insightText: 'Electric trucks showed 15% better efficiency in urban routes with frequent stops',
            insightType: 'efficiency',
            isPinned: false,
            dateGenerated: new Date(currentDate.getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
            createdAt: currentDate.toISOString(),
        },
        {
            insightText: 'Route optimization saved 2.5 hours average delivery time across all active routes',
            insightType: 'route',
            isPinned: true,
            dateGenerated: new Date(currentDate.getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
            createdAt: currentDate.toISOString(),
        },
        {
            insightText: 'Operational costs decreased by 18% through improved capacity utilization strategies',
            insightType: 'cost',
            isPinned: false,
            dateGenerated: new Date(currentDate.getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
            createdAt: currentDate.toISOString(),
        },
        {
            insightText: 'Heavy duty trucks consumed 12% less fuel when following quantum-optimized routes during peak hours',
            insightType: 'fuel',
            isPinned: true,
            dateGenerated: new Date(currentDate.getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
            createdAt: currentDate.toISOString(),
        },
        {
            insightText: 'Cross-dock operations improved by 34% efficiency when trucks arrive within optimized time windows',
            insightType: 'efficiency',
            isPinned: false,
            dateGenerated: new Date(currentDate.getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
            createdAt: currentDate.toISOString(),
        },
        {
            insightText: 'Dynamic route adjustments reduced total distance traveled by 28% during high-priority deliveries',
            insightType: 'route',
            isPinned: false,
            dateGenerated: new Date(currentDate.getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
            createdAt: currentDate.toISOString(),
        },
        {
            insightText: 'Fleet maintenance costs dropped by 22% due to optimized routing reducing vehicle wear and tear',
            insightType: 'cost',
            isPinned: false,
            dateGenerated: new Date(currentDate.getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
            createdAt: currentDate.toISOString(),
        },
        {
            insightText: 'Idle time reduced by 41 minutes per truck per day through improved pickup sequence optimization',
            insightType: 'fuel',
            isPinned: false,
            dateGenerated: new Date(currentDate.getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
            createdAt: currentDate.toISOString(),
        },
        {
            insightText: 'Multi-stop route consolidation achieved 95% capacity utilization while maintaining delivery windows',
            insightType: 'route',
            isPinned: false,
            dateGenerated: new Date(currentDate.getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
            createdAt: currentDate.toISOString(),
        },
    ];

    await db.insert(performanceInsights).values(sampleInsights);
    
    console.log('✅ Performance insights seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});