import prisma from '@/lib/prisma';
import { ListingQuery } from '@/lib/types';

export async function getListings(query: ListingQuery) {
    const {
        page = 1,
        limit = 12,
        rentType,
        minRent,
        maxRent,
        keyword
    } = query;

    const where: any = {
        status: 'APPROVED',
    };

    if (rentType) {
        where.rentType = rentType;
    }

    if (minRent !== undefined || maxRent !== undefined) {
        where.rent = {};
        if (minRent !== undefined) where.rent.gte = minRent;
        if (maxRent !== undefined) where.rent.lte = maxRent;
    }

    if (keyword) {
        where.OR = [
            { title: { contains: keyword, mode: 'insensitive' } },
            { address: { contains: keyword, mode: 'insensitive' } },
            { description: { contains: keyword, mode: 'insensitive' } },
        ];
    }

    const [listings, total] = await Promise.all([
        prisma.listing.findMany({
            where,
            select: {
                id: true,
                title: true,
                rent: true,
                address: true,
                rentType: true,
                area: true,
                floor: true,
                tags: true,
                images: true,
                createdAt: true,
                author: {
                    select: {
                        id: true,
                        nickname: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
            skip: (page - 1) * limit,
            take: limit,
        }),
        prisma.listing.count({ where }),
    ]);

    return {
        listings,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
}
