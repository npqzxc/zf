/**
 * 我的房源 API
 * GET /api/listings/my - 获取当前用户发布的所有房源
 */
import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { getAuthUser, unauthorizedResponse } from '@/lib/auth';
import { listingQuerySchema } from '@/lib/validations';
import { paginatedResponse, validationErrorResponse, serverErrorResponse } from '@/lib/response';

export async function GET(request: NextRequest) {
  try {
    // 1. 验证用户登录
    const authUser = getAuthUser(request);
    if (!authUser) {
      return unauthorizedResponse('请先登录');
    }
    
    // 2. 解析查询参数
    const { searchParams } = new URL(request.url);
    const queryResult = listingQuerySchema.safeParse({
      page: searchParams.get('page'),
      limit: searchParams.get('limit'),
    });
    
    if (!queryResult.success) {
      return validationErrorResponse(queryResult.error.flatten().fieldErrors as Record<string, string[]>);
    }
    
    const { page, limit } = queryResult.data;
    
    // 3. 查询当前用户的房源
    const where = { authorId: authUser.userId };
    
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
          description: true,
          contactPhone: true,
          images: true,
          status: true,
          rejectReason: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.listing.count({ where }),
    ]);
    
    // 4. 返回分页数据
    return paginatedResponse(listings, { page, limit, total });
    
  } catch (error) {
    console.error('Get my listings error:', error);
    return serverErrorResponse();
  }
}
