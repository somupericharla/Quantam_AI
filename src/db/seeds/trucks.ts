import { db } from '@/db';
import { trucks } from '@/db/schema';

async function main() {
    const sampleTrucks = [
        {
            truckNumber: 'TR001',
            imageUrl: 'https://images.unsplash.com/photo-1566892830652-e89a4c397d9e?w=800&q=80',
            capacity: 35,
            truckType: 'Standard',
            availability: 'Available',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        },
        {
            truckNumber: 'TR002',
            imageUrl: 'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=800&q=80',
            capacity: 40,
            truckType: 'Heavy Duty',
            availability: 'Available',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        },
        {
            truckNumber: 'TR003',
            imageUrl: 'https://images.unsplash.com/photo-1493663284031-b7e3aaa4c4bc?w=800&q=80',
            capacity: 28,
            truckType: 'Electric',
            availability: 'Available',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        },
        {
            truckNumber: 'TR004',
            imageUrl: 'https://images.unsplash.com/photo-1584464491033-06628f3a6b7b?w=800&q=80',
            capacity: 32,
            truckType: 'Standard',
            availability: 'Available',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        },
        {
            truckNumber: 'TR005',
            imageUrl: 'https://images.unsplash.com/photo-1519003722824-194d4455a60c?w=800&q=80',
            capacity: 38,
            truckType: 'Heavy Duty',
            availability: 'Available',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        },
        {
            truckNumber: 'TR006',
            imageUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80',
            capacity: 30,
            truckType: 'Electric',
            availability: 'Available',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        },
        {
            truckNumber: 'TR007',
            imageUrl: 'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=800&q=80',
            capacity: 36,
            truckType: 'Standard',
            availability: 'Available',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        },
        {
            truckNumber: 'TR008',
            imageUrl: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&q=80',
            capacity: 25,
            truckType: 'Electric',
            availability: 'Available',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        },
        {
            truckNumber: 'TR009',
            imageUrl: 'https://images.unsplash.com/photo-1494412651409-8963ce7935a7?w=800&q=80',
            capacity: 39,
            truckType: 'Heavy Duty',
            availability: 'Available',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        },
        {
            truckNumber: 'TR010',
            imageUrl: 'https://images.unsplash.com/photo-1583212292454-1fe6229603b7?w=800&q=80',
            capacity: 34,
            truckType: 'Standard',
            availability: 'Available',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        }
    ];

    await db.insert(trucks).values(sampleTrucks);
    
    console.log('✅ Trucks seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});