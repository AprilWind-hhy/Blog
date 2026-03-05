// 数据库初始化脚本：根据 database.md 的设计自动创建表
// 需要先安装 mysql2，并正确配置环境变量（DB_HOST / DB_PORT / DB_USER / DB_PASSWORD / DB_NAME）

const { pool } = require('../config/db');

// 定义建表 SQL（MySQL）
const createTablesSql = [
  // 用户表
  `
  CREATE TABLE IF NOT EXISTS users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键',
    username VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名（唯一）',
    email VARCHAR(100) NOT NULL UNIQUE COMMENT '邮箱（唯一）',
    password VARCHAR(255) NOT NULL COMMENT '加密后的密码',
    avatar VARCHAR(255) DEFAULT NULL COMMENT '头像 URL',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间'
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';
  `,

  // 分类表
  `
  CREATE TABLE IF NOT EXISTS categories (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键',
    name VARCHAR(50) NOT NULL UNIQUE COMMENT '分类名称',
    description VARCHAR(255) DEFAULT NULL COMMENT '分类描述'
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='分类表';
  `,

  // 文章表
  `
  CREATE TABLE IF NOT EXISTS articles (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键',
    title VARCHAR(200) NOT NULL COMMENT '标题',
    content MEDIUMTEXT NOT NULL COMMENT '内容（Markdown）',
    cover VARCHAR(255) DEFAULT NULL COMMENT '封面图 URL',
    category_id INT UNSIGNED DEFAULT NULL COMMENT '分类 ID（关联 categories）',
    tags JSON DEFAULT NULL COMMENT '标签（JSON 数组）',
    author_id INT UNSIGNED NOT NULL COMMENT '作者 ID（关联 users）',
    views INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '浏览次数',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    CONSTRAINT fk_articles_author FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_articles_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL ON UPDATE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='文章表';
  `
];

async function init() {
  console.log('开始初始化数据库表...');
  const connection = await pool.getConnection();

  try {
    // 确保使用正确的数据库
    const dbName = process.env.DB_NAME || 'blog';
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
    await connection.query(`USE \`${dbName}\`;`);

    for (const sql of createTablesSql) {
      // 逐条执行建表语句
      // eslint-disable-next-line no-await-in-loop
      await connection.query(sql);
    }

    console.log('数据库表创建完成。');
  } catch (err) {
    console.error('初始化数据库表失败：', err);
  } finally {
    connection.release();
    // 主动结束进程
    process.exit(0);
  }
}

if (require.main === module) {
  init();
}

