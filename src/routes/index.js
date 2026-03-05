// 路由入口：聚合并导出所有子路由
const express = require('express');
const authRoutes = require('./authRoutes');
const postRoutes = require('./postRoutes');
const categoryRoutes = require('./categoryRoutes');

const router = express.Router();

// 健康检查接口，方便前后端联调验证服务是否正常
router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

// 认证相关路由（注册 / 登录）
router.use('/auth', authRoutes);

// 文章相关路由（增删改查）
router.use('/posts', postRoutes);

// 分类列表（供首页筛选等使用）
router.use('/categories', categoryRoutes);

module.exports = router;

