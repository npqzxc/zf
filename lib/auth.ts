/**
 * JWT 认证相关工具函数
 */
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { NextRequest } from 'next/server';
import { Role } from '@prisma/client';

// JWT 密钥，从环境变量读取
const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-do-not-use-in-production';

// Token 过期时间（7天）
const TOKEN_EXPIRY = '7d';

// JWT Payload 类型定义
export interface JWTPayload {
  userId: string;
  email: string;
  role: Role;
}

// 解析后的用户信息类型
export interface AuthUser {
  userId: string;
  email: string;
  role: Role;
}

/**
 * 生成 JWT Token
 */
export function generateToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });
}

/**
 * 验证并解析 JWT Token
 */
export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch {
    return null;
  }
}

/**
 * 从请求头中提取并验证 Token
 * @param request Next.js 请求对象
 * @returns 解析后的用户信息，验证失败返回 null
 */
export function getAuthUser(request: NextRequest): AuthUser | null {
  const authHeader = request.headers.get('authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  
  const token = authHeader.substring(7); // 移除 "Bearer " 前缀
  const payload = verifyToken(token);
  
  if (!payload) {
    return null;
  }
  
  return {
    userId: payload.userId,
    email: payload.email,
    role: payload.role,
  };
}

/**
 * 密码哈希
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

/**
 * 验证密码
 */
export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}

/**
 * 检查用户是否为管理员
 */
export function isAdmin(user: AuthUser | null): boolean {
  return user?.role === 'ADMIN';
}

/**
 * 创建未授权响应
 */
export function unauthorizedResponse(message = '未授权访问') {
  return Response.json({ error: message }, { status: 401 });
}

/**
 * 创建禁止访问响应
 */
export function forbiddenResponse(message = '权限不足') {
  return Response.json({ error: message }, { status: 403 });
}
