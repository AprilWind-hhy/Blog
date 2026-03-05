// 文章相关路由
const express = require('express');
const authMiddleware = require('../middleware/auth');
const { createPost, getPostList, getPostDetail, updatePost, deletePost } = require('../controllers/articleController');

const router = express.Router();

// 获取文章列表
router.get('/', getPostList);

// 获取文章详情（并增加浏览次数）
router.get('/:id', getPostDetail);

// 创建文章（需要登录）
router.post('/', authMiddleware, createPost);

// 更新文章（需要登录且只能更新自己的文章）
router.put('/:id', authMiddleware, updatePost);

// 删除文章（需要登录且只能删除自己的文章）
router.delete('/:id', authMiddleware, deletePost);

module.exports = router;

