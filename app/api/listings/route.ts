/**
 * 房源列表 API
 * GET /api/listings - 获取已审核房源列表（公开）
 * POST /api/listings - 发布新房源（需登录）
 */
import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { getAuthUser, unauthorizedResponse } from '@/lib/auth';
import { createListingSchema, listingQuerySchema } from '@/lib/validations';
import { successResponse, paginatedResponse, validationErrorResponse, serverErrorResponse } from '@/lib/response';
import { getListings } from '@/lib/services/listing-service';

/**
 * 获取已审核的房源列表（公开接口）
 */
export async function GET(request: NextRequest) {
  try {
    // 1. 解析查询参数
    const { searchParams } = new URL(request.url);
    const queryResult = listingQuerySchema.safeParse({
      page: searchParams.get('page'),
      limit: searchParams.get('limit'),
      rentType: searchParams.get('rentType'),
      minRent: searchParams.get('minRent'),
      maxRent: searchParams.get('maxRent'),
      keyword: searchParams.get('keyword'),
    });

    if (!queryResult.success) {
      return validationErrorResponse(queryResult.error.flatten().fieldErrors as Record<string, string[]>);
    }

    const { page, limit, rentType, minRent, maxRent, keyword } = queryResult.data;

    // 2. 构建查询条件（只返回已审核通过的房源）
    const where: Record<string, unknown> = {
      status: 'APPROVED',
    };

    if (rentType) {
      where.rentType = rentType;
    }

    if (minRent !== undefined || maxRent !== undefined) {
      where.rent = {};
      if (minRent !== undefined) {
        (where.rent as Record<string, number>).gte = minRent;
      }
      if (maxRent !== undefined) {
        (where.rent as Record<string, number>).lte = maxRent;
      }
    }

    if (keyword) {
      where.OR = [
        { title: { contains: keyword, mode: 'insensitive' } },
        { address: { contains: keyword, mode: 'insensitive' } },
        { description: { contains: keyword, mode: 'insensitive' } },
      ];
    }

    // 3. 查询数据
    const { listings, pagination } = await getListings({
      page,
      limit,
      rentType,
      minRent,
      maxRent,
      keyword,
    });

    // 4. 返回分页数据
    return paginatedResponse(listings, pagination);

  } catch (error) {
    console.error('Get listings error:', error);
    return serverErrorResponse();
  }
}

/**
 * 发布新房源（需登录）
 */
export async function POST(request: NextRequest) {
  try {
    // 1. 验证用户登录
    const authUser = getAuthUser(request);
    if (!authUser) {
      return unauthorizedResponse('请先登录');
    }

    // 2. 解析并验证请求体
    const body = await request.json();
    const result = createListingSchema.safeParse(body);

    if (!result.success) {
      return validationErrorResponse(result.error.flatten().fieldErrors as Record<string, string[]>);
    }

    // 3. 创建房源（默认为待审核状态）
    const listing = await prisma.listing.create({
      data: {
        ...result.data,
        tags: result.data.tags ?? [],
        images: result.data.images ?? [],
        authorId: authUser.userId,
        status: 'PENDING',
      },
      select: {
        id: true,
        title: true,
        rent: true,
        address: true,
        rentType: true,
        area: true,
        floor: true,
        tags: true,
        description: true,
        contactPhone: true,
        images: true,
        status: true,
        createdAt: true,
      },
    });

    // 4. 返回成功响应
    return successResponse(listing, '房源发布成功，等待审核');

  } catch (error) {
    console.error('Create listing error:', error);
    return serverErrorResponse();
  }
}
