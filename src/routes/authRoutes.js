// 认证相关路由：注册与登录
const express = require('express');
const { register, login } = require('../controllers/userController');

const router = express.Router();

// 注册
router.post('/register', register);

// 登录
router.post('/login', login);

module.exports = router;

