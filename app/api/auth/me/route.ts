/**
 * 获取当前用户信息 API
 * GET /api/auth/me
 */
import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { getAuthUser, unauthorizedResponse } from '@/lib/auth';
import { successResponse, errorResponse, serverErrorResponse } from '@/lib/response';

export async function GET(request: NextRequest) {
  try {
    // 1. 验证用户登录状态
    const authUser = getAuthUser(request);
    if (!authUser) {
      return unauthorizedResponse('请先登录');
    }
    
    // 2. 查询用户信息
    const user = await prisma.user.findUnique({
      where: { id: authUser.userId },
      select: {
        id: true,
        email: true,
        nickname: true,
        role: true,
        createdAt: true,
      },
    });
    
    if (!user) {
      return errorResponse('用户不存在', 404);
    }
    
    // 3. 返回用户信息
    return successResponse(user);
    
  } catch (error) {
    console.error('Get me error:', error);
    return serverErrorResponse();
  }
}
