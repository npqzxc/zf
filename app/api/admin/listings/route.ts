/**
 * 管理员 - 房源列表 API
 * GET /api/admin/listings - 获取待审核房源列表（仅管理员）
 */
import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { getAuthUser, isAdmin, unauthorizedResponse, forbiddenResponse } from '@/lib/auth';
import { listingQuerySchema, listingStatusEnum } from '@/lib/validations';
import { paginatedResponse, validationErrorResponse, serverErrorResponse } from '@/lib/response';
import { z } from 'zod';

// 扩展查询参数，支持按状态筛选
const adminListingQuerySchema = listingQuerySchema.extend({
  status: listingStatusEnum.optional(),
});

export async function GET(request: NextRequest) {
  try {
    // 1. 验证管理员权限
    const authUser = getAuthUser(request);
    if (!authUser) {
      return unauthorizedResponse('请先登录');
    }
    if (!isAdmin(authUser)) {
      return forbiddenResponse('需要管理员权限');
    }
    
    // 2. 解析查询参数
    const { searchParams } = new URL(request.url);
    const queryResult = adminListingQuerySchema.safeParse({
      page: searchParams.get('page'),
      limit: searchParams.get('limit'),
      status: searchParams.get('status'),
      keyword: searchParams.get('keyword'),
    });
    
    if (!queryResult.success) {
      return validationErrorResponse(queryResult.error.flatten().fieldErrors as Record<string, string[]>);
    }
    
    const { page, limit, status, keyword } = queryResult.data;
    
    // 3. 构建查询条件
    const where: Record<string, unknown> = {};
    
    // 默认显示待审核的房源
    if (status) {
      where.status = status;
    } else {
      where.status = 'PENDING';
    }
    
    if (keyword) {
      where.OR = [
        { title: { contains: keyword, mode: 'insensitive' } },
        { address: { contains: keyword, mode: 'insensitive' } },
      ];
    }
    
    // 4. 查询数据
    const [listings, total] = await Promise.all([
      prisma.listing.findMany({
        where,
        include: {
          author: {
            select: {
              id: true,
              email: true,
              nickname: true,
            },
          },
        },
        orderBy: { createdAt: 'asc' }, // 先提交的先审核
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.listing.count({ where }),
    ]);
    
    // 5. 返回分页数据
    return paginatedResponse(listings, { page, limit, total });
    
  } catch (error) {
    console.error('Admin get listings error:', error);
    return serverErrorResponse();
  }
}
