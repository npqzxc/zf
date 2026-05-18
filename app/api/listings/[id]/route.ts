/**
 * 房源详情 API
 * GET /api/listings/[id] - 获取房源详情
 * PUT /api/listings/[id] - 更新房源（仅作者可操作）
 * DELETE /api/listings/[id] - 删除房源（仅作者或管理员可操作）
 */
import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { getAuthUser, isAdmin, unauthorizedResponse, forbiddenResponse } from '@/lib/auth';
import { updateListingSchema } from '@/lib/validations';
import { successResponse, errorResponse, validationErrorResponse, serverErrorResponse } from '@/lib/response';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * 获取房源详情
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const authUser = getAuthUser(request);
    
    // 查询房源
    const listing = await prisma.listing.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            nickname: true,
          },
        },
      },
    });
    
    if (!listing) {
      return errorResponse('房源不存在', 404);
    }
    
    // 非审核通过的房源，只有作者和管理员可以查看
    if (listing.status !== 'APPROVED') {
      if (!authUser) {
        return errorResponse('房源不存在', 404);
      }
      if (authUser.userId !== listing.authorId && !isAdmin(authUser)) {
        return errorResponse('房源不存在', 404);
      }
    }
    
    return successResponse(listing);
    
  } catch (error) {
    console.error('Get listing error:', error);
    return serverErrorResponse();
  }
}

/**
 * 更新房源（仅作者可操作，且仅在 pending/rejected 状态下可编辑）
 */
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    
    // 1. 验证登录
    const authUser = getAuthUser(request);
    if (!authUser) {
      return unauthorizedResponse('请先登录');
    }
    
    // 2. 查询房源
    const listing = await prisma.listing.findUnique({
      where: { id },
    });
    
    if (!listing) {
      return errorResponse('房源不存在', 404);
    }
    
    // 3. 验证权限（只有作者可以编辑）
    if (listing.authorId !== authUser.userId) {
      return forbiddenResponse('您无权编辑此房源');
    }
    
    // 4. 已通过的房源不能直接编辑（需要重新提交审核）
    if (listing.status === 'APPROVED') {
      return errorResponse('已审核通过的房源不能直接编辑，请联系管理员', 400);
    }
    
    // 5. 验证请求体
    const body = await request.json();
    const result = updateListingSchema.safeParse(body);
    
    if (!result.success) {
      return validationErrorResponse(result.error.flatten().fieldErrors as Record<string, string[]>);
    }
    
    // 6. 更新房源（编辑后重置为待审核状态）
    const updatedListing = await prisma.listing.update({
      where: { id },
      data: {
        ...result.data,
        status: 'PENDING',
        rejectReason: null,
      },
    });
    
    return successResponse(updatedListing, '房源更新成功，等待重新审核');
    
  } catch (error) {
    console.error('Update listing error:', error);
    return serverErrorResponse();
  }
}

/**
 * 删除房源（作者或管理员可操作）
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    
    // 1. 验证登录
    const authUser = getAuthUser(request);
    if (!authUser) {
      return unauthorizedResponse('请先登录');
    }
    
    // 2. 查询房源
    const listing = await prisma.listing.findUnique({
      where: { id },
    });
    
    if (!listing) {
      return errorResponse('房源不存在', 404);
    }
    
    // 3. 验证权限（作者或管理员可删除）
    if (listing.authorId !== authUser.userId && !isAdmin(authUser)) {
      return forbiddenResponse('您无权删除此房源');
    }
    
    // 4. 删除房源
    await prisma.listing.delete({
      where: { id },
    });
    
    return successResponse(null, '房源删除成功');
    
  } catch (error) {
    console.error('Delete listing error:', error);
    return serverErrorResponse();
  }
}
