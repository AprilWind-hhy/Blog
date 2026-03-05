// 分类相关控制器

const { listCategories } = require('../models/category');

// 获取全部分类列表（用于首页筛选等）
async function getCategoryList(req, res) {
  try {
    const categories = await listCategories();
    return res.json({ list: categories });
  } catch (err) {
    console.error('获取分类列表异常：', err);
    return res.status(500).json({ message: '服务器内部错误' });
  }
}

module.exports = {
  getCategoryList
};
