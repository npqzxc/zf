/**
 * 管理员 - 房源管理 API
 * PUT /api/admin/listings/[id] - 修改房源（管理员强制修改）
 * DELETE /api/admin/listings/[id] - 删除违规房源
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
 * 管理员修改房源
 */
export async function PUT(request: NextRequest, { params }: RouteParams) {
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
    
    // 3. 验证请求体
    const body = await request.json();
    const result = updateListingSchema.safeParse(body);
    
    if (!result.success) {
      return validationErrorResponse(result.error.flatten().fieldErrors as Record<string, string[]>);
    }
    
    // 4. 更新房源（管理员修改不改变审核状态）
    const updatedListing = await prisma.listing.update({
      where: { id },
      data: result.data,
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
    
    return successResponse(updatedListing, '房源信息已更新');
    
  } catch (error) {
    console.error('Admin update listing error:', error);
    return serverErrorResponse();
  }
}

/**
 * 管理员删除房源
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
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
    
    // 3. 删除房源
    await prisma.listing.delete({
      where: { id },
    });
    
    return successResponse(null, '房源已删除');
    
  } catch (error) {
    console.error('Admin delete listing error:', error);
    return serverErrorResponse();
  }
}
