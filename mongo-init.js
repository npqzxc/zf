// MongoDB 初始化脚本
// 注意：此脚本在 replica set 初始化前运行，只能创建索引

db = db.getSiblingDB('zufang');

// 创建集合
db.createCollection('users');
db.createCollection('listings');

// 为 users 集合创建索引
db.users.createIndex({ email: 1 }, { unique: true });

// 为 listings 集合创建索引
db.listings.createIndex({ status: 1, createdAt: -1 });
db.listings.createIndex({ authorId: 1 });

print('MongoDB collections and indexes created!');
