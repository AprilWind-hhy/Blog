// MySQL 数据库连接配置（使用 mysql2/promise）
const mysql = require('mysql2/promise');

// 创建连接池，生产环境建议通过环境变量配置
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost', // 数据库主机
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306, // 端口
  user: process.env.DB_USER || 'root', // 用户名
  password: process.env.DB_PASSWORD || '', // 密码
  database: process.env.DB_NAME || 'blog', // 数据库名，默认 blog
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// 一个简单的测试函数，方便在启动时检测数据库连通性
async function testConnection() {
  try {
    const connection = await pool.getConnection();
    await connection.ping();
    connection.release();
    console.log('数据库连接成功');
  } catch (err) {
    console.error('数据库连接失败，请检查配置：', err.message);
  }
}

// 仅在直接运行本文件时进行一次连通性测试
if (require.main === module) {
  testConnection();
}

module.exports = {
  pool,
  testConnection
};

