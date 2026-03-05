// 认证中间件：验证 JWT，并在通过时将用户信息挂载到 req.user
const jwt = require('jsonwebtoken');

// 从环境变量中获取 JWT 密钥
function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    // 开发环境兜底，正式环境必须配置 JWT_SECRET
    return 'dev-jwt-secret-change-me';
  }
  return secret;
}

// 验证用户是否已登录
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization || '';

  if (!authHeader) {
    return res.status(401).json({ message: '未提供认证信息' });
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(401).json({ message: '认证信息格式错误' });
  }

  const token = parts[1];

  try {
    const payload = jwt.verify(token, getJwtSecret());
    // 将解析出的用户信息挂载到请求对象，后续处理可直接使用
    req.user = {
      id: payload.id,
      username: payload.username
    };
    return next();
  } catch (err) {
    console.error('JWT 验证失败：', err.message);
    return res.status(401).json({ message: '登录状态无效或已过期' });
  }
}

module.exports = authMiddleware;

