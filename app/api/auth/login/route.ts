/**
 * 用户登录 API
 * POST /api/auth/login
 */
import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { verifyPassword, generateToken } from '@/lib/auth';
import { loginSchema } from '@/lib/validations';
import { successResponse, errorResponse, validationErrorResponse, serverErrorResponse } from '@/lib/response';

export async function POST(request: NextRequest) {
  try {
    // 1. 解析请求体
    const body = await request.json();
    
    // 2. 验证参数
    const result = loginSchema.safeParse(body);
    if (!result.success) {
      return validationErrorResponse(result.error.flatten().fieldErrors as Record<string, string[]>);
    }
    
    const { email, password } = result.data;
    
    // 3. 查找用户
    const user = await prisma.user.findUnique({
      where: { email },
    });
    
    if (!user) {
      return errorResponse('邮箱或密码错误', 401);
    }
    
    // 4. 验证密码
    const isValid = await verifyPassword(password, user.password);
    if (!isValid) {
      return errorResponse('邮箱或密码错误', 401);
    }
    
    // 5. 生成 Token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });
    
    // 6. 返回成功响应
    return successResponse({
      token,
      user: {
        id: user.id,
        email: user.email,
        nickname: user.nickname,
        role: user.role,
      },
    }, '登录成功');
    
  } catch (error) {
    console.error('Login error:', error);
    return serverErrorResponse();
  }
}
