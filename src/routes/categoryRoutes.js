// 分类相关路由
const express = require('express');
const { getCategoryList } = require('../controllers/categoryController');

const router = express.Router();

router.get('/', getCategoryList);

module.exports = router;
