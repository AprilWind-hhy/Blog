// 入口文件：启动 Express 服务器
const app = require('./src/app');

// 从环境变量读取端口，默认 3000
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`服务器已启动，端口：${PORT}`);
});

