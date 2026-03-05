// 文章数据模型：封装对 articles 表的增删改查操作

const { pool } = require('../config/db');

// 创建文章
async function createArticle({ title, content, cover = null, categoryId = null, tags = null, authorId }) {
  const sql =
    'INSERT INTO articles (title, content, cover, category_id, tags, author_id, views) VALUES (?, ?, ?, ?, ?, ?, 0)';

  const tagsValue = Array.isArray(tags) ? JSON.stringify(tags) : tags;

  const [result] = await pool.execute(sql, [title, content, cover, categoryId, tagsValue, authorId]);

  return {
    id: result.insertId,
    title,
    content,
    cover,
    category_id: categoryId,
    tags,
    author_id: authorId,
    views: 0
  };
}

// 根据 ID 查询文章
async function getArticleById(id) {
  const sql = 'SELECT * FROM articles WHERE id = ? LIMIT 1';
  const [rows] = await pool.query(sql, [id]);
  return rows[0] || null;
}

// 浏览次数 +1
async function incrementArticleViews(id) {
  const sql = 'UPDATE articles SET views = views + 1 WHERE id = ?';
  const [result] = await pool.execute(sql, [id]);
  return result.affectedRows > 0;
}

// 更新文章（只允许作者本人）
async function updateArticleById(id, authorId, fields) {
  const allowedFields = ['title', 'content', 'cover', 'category_id', 'tags'];
  const setParts = [];
  const values = [];

  if (fields.category !== undefined && fields.category_id === undefined) {
    // 如果控制器传入的是 category（分类 ID），在这里映射到 category_id
    // category 字段在数据库中对应的是 category_id
    // eslint-disable-next-line no-param-reassign
    fields.category_id = fields.category;
  }

  for (const key of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(fields, key) && fields[key] !== undefined) {
      setParts.push(`${key} = ?`);
      if (key === 'tags' && Array.isArray(fields[key])) {
        values.push(JSON.stringify(fields[key]));
      } else {
        values.push(fields[key]);
      }
    }
  }

  if (setParts.length === 0) {
    return false;
  }

  const sql = `UPDATE articles SET ${setParts.join(', ')} WHERE id = ? AND author_id = ?`;
  values.push(id, authorId);

  const [result] = await pool.execute(sql, values);
  return result.affectedRows > 0;
}

// 删除文章（只允许作者本人）
async function deleteArticleById(id, authorId) {
  const sql = 'DELETE FROM articles WHERE id = ? AND author_id = ?';
  const [result] = await pool.execute(sql, [id, authorId]);
  return result.affectedRows > 0;
}

// 获取文章列表，支持分页 / 分类筛选 / 关键字搜索，并关联作者名、分类名
async function listArticles({ page = 1, pageSize = 10, categoryId = null, keyword = null }) {
  const offset = (page - 1) * pageSize;

  const whereParts = [];
  const params = [];

  if (categoryId) {
    whereParts.push('a.category_id = ?');
    params.push(categoryId);
  }

  if (keyword) {
    whereParts.push('(a.title LIKE ? OR a.content LIKE ?)');
    const like = `%${keyword}%`;
    params.push(like, like);
  }

  const whereSql = whereParts.length ? `WHERE ${whereParts.join(' AND ')}` : '';

  const listSql = `SELECT a.id, a.title, a.content, a.cover, a.category_id, a.tags, a.author_id, a.views, a.created_at, a.updated_at,
    u.username AS author_username,
    c.name AS category_name
    FROM articles a
    LEFT JOIN users u ON a.author_id = u.id
    LEFT JOIN categories c ON a.category_id = c.id
    ${whereSql} ORDER BY a.created_at DESC LIMIT ? OFFSET ?`;
  const countSql = `SELECT COUNT(*) AS total FROM articles a ${whereSql}`;

  const listParams = [...params, pageSize, offset];
  const countParams = [...params];

  const [rows] = await pool.query(listSql, listParams);
  const [countRows] = await pool.query(countSql, countParams);

  const total = countRows[0]?.total || 0;

  return {
    list: rows,
    total
  };
}

module.exports = {
  createArticle,
  getArticleById,
  incrementArticleViews,
  updateArticleById,
  deleteArticleById,
  listArticles
};

