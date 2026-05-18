/**
 * Next.js Instrumentation
 * 在服务器启动时运行初始化代码
 */
export async function register() {
  // 只在服务器端运行
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { seedDatabase } = await import('./lib/seed');
    
    // 延迟执行，确保数据库连接就绪
    setTimeout(async () => {
      await seedDatabase();
    }, 3000);
  }
}
