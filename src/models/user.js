// 用户数据模型：封装对 users 表的读写操作

const { pool } = require('../config/db');

// 通过用户名查询用户
async function findUserByUsername(username) {
  const sql = 'SELECT * FROM users WHERE username = ? LIMIT 1';
  const [rows] = await pool.query(sql, [username]);
  return rows[0] || null;
}

// 通过邮箱查询用户
async function findUserByEmail(email) {
  const sql = 'SELECT * FROM users WHERE email = ? LIMIT 1';
  const [rows] = await pool.query(sql, [email]);
  return rows[0] || null;
}

// 创建新用户，返回包含主键 ID 的简要用户信息
async function createUser({ username, email, passwordHash, avatar = null }) {
  const sql = 'INSERT INTO users (username, email, password, avatar) VALUES (?, ?, ?, ?)';
  const [result] = await pool.execute(sql, [username, email, passwordHash, avatar]);

  return {
    id: result.insertId,
    username,
    email,
    avatar,
    // created_at 由数据库设置，这里返回当前时间作为近似值，实际以数据库为准
    created_at: new Date()
  };
}

module.exports = {
  findUserByUsername,
  findUserByEmail,
  createUser
};

