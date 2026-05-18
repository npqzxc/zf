/**
 * 用户注册 API
 * POST /api/auth/register
 */
import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { hashPassword, generateToken } from '@/lib/auth';
import { registerSchema } from '@/lib/validations';
import { successResponse, errorResponse, validationErrorResponse, serverErrorResponse } from '@/lib/response';

export async function POST(request: NextRequest) {
  try {
    // 1. 解析请求体
    const body = await request.json();
    
    // 2. 验证参数
    const result = registerSchema.safeParse(body);
    if (!result.success) {
      return validationErrorResponse(result.error.flatten().fieldErrors as Record<string, string[]>);
    }
    
    const { email, password, nickname } = result.data;
    
    // 3. 检查邮箱是否已注册
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });
    
    if (existingUser) {
      return errorResponse('该邮箱已被注册', 409);
    }
    
    // 4. 创建用户
    const hashedPassword = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        nickname,
        role: 'USER',
      },
    });
    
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
    }, '注册成功');
    
  } catch (error) {
    console.error('Register error:', error);
    return serverErrorResponse();
  }
}
