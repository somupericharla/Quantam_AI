import { db } from '@/db';
import { shipmentOrders } from '@/db/schema';

async function main() {
    const pickupPoints = [
        'Downtown Warehouse',
        'Port Authority',
        'Industrial District',
        'Airport Cargo',
        'North Side Distribution',
        'Riverside Depot',
        'Central Market Hub',
        'East End Storage',
        'Metro Logistics Center',
        'Westgate Terminal',
        'Southport Facility',
        'Urban Distribution Hub'
    ];

    const currentDate = new Date();
    const sampleShipmentOrders = [];

    for (let i = 1; i <= 30; i++) {
        const orderNumber = `ORD${String(i).padStart(3, '0')}`;
        const truckId = Math.floor(Math.random() * 10) + 1;
        const pickupPoint = pickupPoints[Math.floor(Math.random() * pickupPoints.length)];
        
        // Generate date within last 30 days
        const daysAgo = Math.floor(Math.random() * 30);
        const orderDate = new Date(currentDate);
        orderDate.setDate(orderDate.getDate() - daysAgo);
        
        // 70% not_reached, 30% reached
        const status = Math.random() < 0.7 ? 'not_reached' : 'reached';
        
        const createdAt = new Date().toISOString();
        
        sampleShipmentOrders.push({
            truckId: truckId,
            orderId: orderNumber,
            pickupPoint: pickupPoint,
            date: orderDate.toISOString().split('T')[0], // YYYY-MM-DD format
            status: status,
            createdAt: createdAt,
            updatedAt: createdAt,
        });
    }

    await db.insert(shipmentOrders).values(sampleShipmentOrders);
    
    console.log('✅ Shipment orders seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});