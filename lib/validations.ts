/**
 * Zod 验证 Schema 定义
 * 用于 API 请求参数验证
 */
import { z } from 'zod';

// ==================== 用户相关 Schema ====================

/**
 * 用户注册验证
 */
export const registerSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  password: z.string().min(6, '密码至少6位').max(100, '密码过长'),
  nickname: z.string().min(2, '昵称至少2个字符').max(20, '昵称最多20个字符'),
});

/**
 * 用户登录验证
 */
export const loginSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  password: z.string().min(1, '请输入密码'),
});

// ==================== 房源相关 Schema ====================

/**
 * 租房类型枚举
 */
export const rentTypeEnum = z.enum(['WHOLE', 'SHARED']);

/**
 * 房源状态枚举
 */
export const listingStatusEnum = z.enum(['PENDING', 'APPROVED', 'REJECTED']);

const phoneSchema = z
  .string()
  .trim()
  .min(6, '联系电话至少6位')
  .max(30, '联系电话最多30位')
  .regex(/^[\d+\-()\s]+$/, '联系电话格式不正确');

const imageSourceSchema = z.string().refine((value) => {
  if (value.startsWith('data:image/')) {
    return true;
  }

  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}, '图片必须为有效的图片链接或上传内容');

/**
 * 创建房源验证
 */
export const createListingSchema = z.object({
  title: z.string().min(5, '标题至少5个字符').max(100, '标题最多100个字符'),
  rent: z.number().int().positive('租金必须为正整数'),
  address: z.string().min(5, '地址至少5个字符').max(200, '地址最多200个字符'),
  rentType: rentTypeEnum,
  // 可选字段
  area: z.number().positive('面积必须为正数').optional(),
  floor: z.string().max(20, '楼层信息最多20个字符').optional(),
  tags: z.array(z.string().max(10)).max(10, '最多10个标签').optional(),
  description: z.string().max(2000, '描述最多2000个字符').optional(),
  contactPhone: phoneSchema,
  images: z.array(imageSourceSchema).max(9, '最多9张图片').optional(),
});

/**
 * 更新房源验证（所有字段可选）
 */
export const updateListingSchema = createListingSchema.partial();

/**
 * 房源查询参数验证
 */
export const listingQuerySchema = z.object({
  page: z.preprocess(
    (val) => (val === null || val === '' ? undefined : val),
    z.coerce.number().int().positive().default(1)
  ),
  limit: z.preprocess(
    (val) => (val === null || val === '' ? undefined : val),
    z.coerce.number().int().positive().max(50).default(10)
  ),
  rentType: z.preprocess(
    (val) => (val === null || val === '' ? undefined : val),
    rentTypeEnum.optional()
  ),
  minRent: z.preprocess(
    (val) => (val === null || val === '' ? undefined : val),
    z.coerce.number().int().nonnegative().optional()
  ),
  maxRent: z.preprocess(
    (val) => (val === null || val === '' ? undefined : val),
    z.coerce.number().int().positive().optional()
  ),
  keyword: z.preprocess(
    (val) => (val === null || val === '' ? undefined : val),
    z.string().max(50).optional()
  ),
});

// ==================== 管理员相关 Schema ====================

/**
 * 审核房源验证
 */
export const reviewListingSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  rejectReason: z.string().max(500, '驳回原因最多500个字符').optional(),
}).refine(
  (data) => {
    // 如果驳回，必须提供原因
    if (data.status === 'REJECTED' && !data.rejectReason) {
      return false;
    }
    return true;
  },
  { message: '驳回时必须提供原因', path: ['rejectReason'] }
);

// 导出类型
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateListingInput = z.infer<typeof createListingSchema>;
export type UpdateListingInput = z.infer<typeof updateListingSchema>;
export type ListingQueryInput = z.infer<typeof listingQuerySchema>;
export type ReviewListingInput = z.infer<typeof reviewListingSchema>;
