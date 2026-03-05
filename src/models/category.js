// 分类数据模型：封装对 categories 表的查询

const { pool } = require('../config/db');

// 获取全部分类列表
async function listCategories() {
  const sql = 'SELECT id, name, description FROM categories ORDER BY id ASC';
  const [rows] = await pool.query(sql);
  return rows;
}

module.exports = {
  listCategories
};
