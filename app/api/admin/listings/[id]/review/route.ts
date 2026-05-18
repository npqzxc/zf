/**
 * 管理员 - 审核房源 API
 * POST /api/admin/listings/[id]/review - 审核房源（通过/驳回）
 */
import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { getAuthUser, isAdmin, unauthorizedResponse, forbiddenResponse } from '@/lib/auth';
import { reviewListingSchema } from '@/lib/validations';
import { successResponse, errorResponse, validationErrorResponse, serverErrorResponse } from '@/lib/response';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    
    // 1. 验证管理员权限
    const authUser = getAuthUser(request);
    if (!authUser) {
      return unauthorizedResponse('请先登录');
    }
    if (!isAdmin(authUser)) {
      return forbiddenResponse('需要管理员权限');
    }
    
    // 2. 查询房源
    const listing = await prisma.listing.findUnique({
      where: { id },
    });
    
    if (!listing) {
      return errorResponse('房源不存在', 404);
    }
    
    // 3. 检查房源状态（只能审核待审核的房源）
    if (listing.status !== 'PENDING') {
      return errorResponse('该房源已被审核，无需重复操作', 400);
    }
    
    // 4. 验证请求体
    const body = await request.json();
    const result = reviewListingSchema.safeParse(body);
    
    if (!result.success) {
      return validationErrorResponse(result.error.flatten().fieldErrors as Record<string, string[]>);
    }
    
    const { status, rejectReason } = result.data;
    
    // 5. 更新房源状态
    const updatedListing = await prisma.listing.update({
      where: { id },
      data: {
        status,
        rejectReason: status === 'REJECTED' ? rejectReason : null,
      },
      include: {
        author: {
          select: {
            id: true,
            email: true,
            nickname: true,
          },
        },
      },
    });
    
    // 6. 返回结果
    const message = status === 'APPROVED' ? '房源已通过审核' : '房源已驳回';
    return successResponse(updatedListing, message);
    
  } catch (error) {
    console.error('Review listing error:', error);
    return serverErrorResponse();
  }
}
