# 租房信息发布与查询平台

面向大学生租房场景的 Next.js 全栈项目，采用“用户发布 + 管理员审核”模式。

## 功能概览

### 普通用户
- 注册 / 登录
- 发布房源
- 填写联系电话
- 上传房源图片
- 查看自己发布的房源与审核状态
- 浏览已审核通过的房源
- 在详情页点击“立即联系”查看发布者电话

### 管理员
- 查看待审核 / 已通过 / 已驳回的房源
- 审核房源（通过 / 驳回）
- 删除违规房源

## 技术栈

| 模块 | 技术 |
| --- | --- |
| 框架 | Next.js 14（App Router） |
| 前端 | React 18 + Tailwind CSS + Lucide React |
| 状态管理 | Zustand（客户端登录态） |
| 数据库 | MongoDB |
| ORM | Prisma |
| 鉴权 | JWT（LocalStorage + Authorization Header） |
| 通知 | React Hot Toast |
| 部署 | Docker + Docker Compose |

## 快速开始

### 使用 Docker Compose

```bash
docker compose up -d
```

启动后访问：

- 平台首页：`http://localhost:3000`
- 管理后台：`http://localhost:3000/admin`

### 管理员初始化（可选）

系统仅在环境变量中显式提供 `ADMIN_SEED_EMAIL` 与 `ADMIN_SEED_PASSWORD` 时才会初始化管理员账户，不再内置默认账号密码。

## 本地开发

### 1. 启动 MongoDB

推荐直接复用仓库里的 MongoDB 服务，这样 Replica Set 会自动初始化：

```bash
docker compose up -d mongodb
```

### 2. 创建环境变量

```bash
cp .env.example .env
```

### 3. 安装依赖并初始化 Prisma

```bash
npm install
npm run prisma:generate
npm run prisma:push
```

### 4. 启动开发服务器

```bash
npm run dev
```

本地开发默认运行在：

- `http://localhost:3001`

## 环境变量

`.env.example` 已提供最小可运行配置：

```env
DATABASE_URL="mongodb://localhost:27017/zufang?replicaSet=rs0&directConnection=true"
JWT_SECRET="replace-this-with-a-strong-secret"
NODE_ENV="development"

# 可选：仅在需要跨域调用 API 时设置
# CORS_ALLOWED_ORIGIN="http://localhost:3000"

# 可选：启用管理员初始化（不再提供硬编码默认账号）
# ADMIN_SEED_EMAIL="admin@example.com"
# ADMIN_SEED_PASSWORD="replace-with-a-strong-password"
# ADMIN_SEED_NICKNAME="管理员"
```

说明：

- `DATABASE_URL` 需要连接到启用了 Replica Set 的 MongoDB。
- 如果你是在宿主机上连接 `docker compose up -d mongodb` 启动的本地容器，需要加上 `directConnection=true`，否则 Prisma 会拿到容器内的副本集地址而无法解析。
- `JWT_SECRET` 用于签发登录 Token，本地开发也建议修改为自己的值。
- `CORS_ALLOWED_ORIGIN` 未设置时不会附加跨域响应头，建议仅在明确需要跨域时配置为单一受信任来源。
- `ADMIN_SEED_*` 变量用于可选管理员初始化，建议使用高强度密码（至少 12 位）。
- 项目没有额外的前端环境变量要求。

## 常用脚本

```bash
npm run dev
npm run build
npm run start
npm run prisma:generate
npm run prisma:push
npm run prisma:studio
```

## 项目结构

```text
app/
  api/                 # API 路由
  listings/[id]/       # 房源详情页
  my-listings/         # 我的发布
  publish/             # 发布房源
  admin/               # 管理后台
components/            # 页面与通用组件
stores/                # Zustand 状态管理
lib/                   # Prisma、鉴权、服务层、类型
prisma/                # Prisma Schema
```

## 数据说明

房源支持以下核心字段：

- `title`：房源标题
- `rent`：月租金
- `address`：详细地址
- `rentType`：整租 / 合租
- `area` / `floor`：可选补充信息
- `tags`：房源亮点
- `description`：详细描述
- `contactPhone`：联系电话
- `images`：房源图片列表
- `status`：审核状态

## 图片上传说明

当前版本为了便于本地直接运行，房源图片会以压缩后的字符串形式写入 MongoDB。

- 优点：不依赖额外对象存储，开箱可用
- 代价：不适合生产环境的大规模图片存储

如果要上线，建议改为对象存储方案，例如 S3、Cloudinary 或 OSS。

## API 概览

### 认证

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### 房源

- `GET /api/listings`
- `GET /api/listings/:id`
- `POST /api/listings`
- `PUT /api/listings/:id`
- `DELETE /api/listings/:id`
- `GET /api/listings/my`

### 管理员

- `GET /api/admin/listings`
- `POST /api/admin/listings/:id/review`
- `PUT /api/admin/listings/:id`
- `DELETE /api/admin/listings/:id`
