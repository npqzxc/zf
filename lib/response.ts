/**
 * API 响应工具函数
 * 统一响应格式
 */

/**
 * 成功响应
 */
export function successResponse<T>(data: T, message = 'success') {
  return Response.json({
    success: true,
    message,
    data,
  });
}

/**
 * 分页响应
 */
export function paginatedResponse<T>(
  data: T[],
  pagination: {
    page: number;
    limit: number;
    total: number;
  }
) {
  return Response.json({
    success: true,
    data,
    pagination: {
      ...pagination,
      totalPages: Math.ceil(pagination.total / pagination.limit),
    },
  });
}

/**
 * 错误响应
 */
export function errorResponse(message: string, status = 400) {
  return Response.json(
    {
      success: false,
      error: message,
    },
    { status }
  );
}

/**
 * 验证错误响应
 */
export function validationErrorResponse(errors: Record<string, string[]>) {
  return Response.json(
    {
      success: false,
      error: '参数验证失败',
      details: errors,
    },
    { status: 400 }
  );
}

/**
 * 服务器错误响应
 */
export function serverErrorResponse(message = '服务器内部错误') {
  return Response.json(
    {
      success: false,
      error: message,
    },
    { status: 500 }
  );
}
