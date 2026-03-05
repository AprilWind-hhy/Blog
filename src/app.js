// 应用主入口：创建并配置 Express 实例
const express = require('express');
const routes = require('./routes');

const app = express();

// 解析 JSON 请求体
app.use(express.json());

// 挂载统一前缀的 API 路由
app.use('/api', routes);

// 简单的根路由，方便快速测试
app.get('/', (req, res) => {
  res.json({ message: '个人博客系统后端已运行' });
});

module.exports = app;

