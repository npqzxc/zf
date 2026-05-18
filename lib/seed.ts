/**
 * 数据库初始化种子
 * 在应用启动时自动创建默认管理员账户
 */
import prisma from './prisma';
import { hashPassword } from './auth';

const ADMIN_EMAIL = process.env.ADMIN_SEED_EMAIL?.trim().toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_SEED_PASSWORD;
const ADMIN_NICKNAME = process.env.ADMIN_SEED_NICKNAME?.trim() || '管理员';
const MIN_ADMIN_PASSWORD_LENGTH = 12;

export async function seedDatabase() {
  try {
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
      console.info('ℹ️ Skip admin seed: ADMIN_SEED_EMAIL or ADMIN_SEED_PASSWORD is not set');
      return;
    }

    if (ADMIN_PASSWORD.length < MIN_ADMIN_PASSWORD_LENGTH) {
      console.warn(`⚠️ Skip admin seed: ADMIN_SEED_PASSWORD must be at least ${MIN_ADMIN_PASSWORD_LENGTH} characters`);
      return;
    }

    // 检查管理员是否已存在
    const existingAdmin = await prisma.user.findUnique({
      where: { email: ADMIN_EMAIL },
    });

    if (!existingAdmin) {
      // 创建默认管理员
      const hashedPassword = await hashPassword(ADMIN_PASSWORD);
      await prisma.user.create({
        data: {
          email: ADMIN_EMAIL,
          password: hashedPassword,
          nickname: ADMIN_NICKNAME,
          role: 'ADMIN',
        },
      });
      console.log(`✅ Seed admin created: ${ADMIN_EMAIL}`);
    } else {
      console.log(`✅ Seed admin already exists: ${ADMIN_EMAIL}`);
    }
  } catch (error) {
    console.error('❌ Failed to seed database:', error);
  }
}
