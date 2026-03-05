## 个人博客系统后端（Node.js + Express）

这是一个为个人博客系统准备的后端项目骨架，基于 **Node.js + Express + MySQL**，已经包含基础目录结构和数据库连接配置。

### 项目结构（关键部分）

- `index.js`：应用入口，启动 Express 服务器  
- `src/app.js`：创建并配置 Express 实例  
- `src/routes/`：路由层（目前有一个 `health` 健康检查接口）  
- `src/controllers/`：控制器层（业务逻辑，已预留 `userController`）  
- `src/models/`：数据模型层（与数据库交互，已预留 `user` 模型示例）  
- `src/middleware/`：中间件（已预留 `auth` 认证中间件占位）  
- `src/config/db.js`：MySQL 数据库连接配置（使用 `mysql2/promise`）  

### 本地环境准备

1. **安装 Node.js 和 npm**
   - 请确保本机已安装 Node.js（建议 18+）并且命令行中可以使用 `node` 和 `npm`。

2. **初始化依赖**

在项目根目录执行：

```bash
npm install express mysql2 jsonwebtoken bcrypt
npm install -D nodemon
```

安装完成后，`package.json` 中会自动写入相应的版本号。

### 运行项目

开发环境（使用 nodemon 自动重启）：

```bash
npm run dev
```

生产/普通启动：

```bash
npm start
```

默认监听端口为 `3000`，你可以通过 `PORT` 环境变量进行覆盖：

```bash
PORT=4000 npm start
```

### 数据库配置

项目使用 `mysql2/promise` 创建连接池，配置在 `src/config/db.js` 中。支持如下环境变量：

- `DB_HOST`：数据库主机，默认 `localhost`
- `DB_PORT`：数据库端口，默认 `3306`
- `DB_USER`：数据库用户名，默认 `root`
- `DB_PASSWORD`：数据库密码，默认空字符串
- `DB_NAME`：数据库名，默认 `blog`

你可以在启动服务前，在命令行中设置环境变量，或在自己的运行环境（如 PM2、Docker 等）里配置。

`db.js` 中提供了一个 `testConnection` 函数，你也可以单独运行该文件测试数据库连通性：

```bash
node src/config/db.js
```

### 后续扩展建议（根据 PRD）

- 在 `src/controllers/userController.js` 中实现：
  - 注册（使用 `bcrypt` 对密码加密）
  - 登录（使用 `jsonwebtoken` 生成 JWT）
  - 获取与编辑个人信息
- 在 `src/middleware/auth.js` 中使用 JWT 实现登录态校验中间件
- 在 `src/models/` 下按模块拆分表对应的模型文件（如 `post.js`、`category.js` 等）
- 在 `src/routes/` 中按资源拆分路由文件（如 `userRoutes.js`、`postRoutes.js`），并在 `routes/index.js` 中统一挂载。

