// 用户相关控制器：实现注册和登录接口

const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { findUserByUsername, findUserByEmail, createUser } = require('../models/user');

// 简单的邮箱格式校验
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// 注册参数校验
function validateRegisterInput(username, email, password) {
  if (!username || !email || !password) {
    return '用户名、邮箱和密码均为必填项';
  }

  const trimmedUsername = String(username).trim();
  if (trimmedUsername.length < 3 || trimmedUsername.length > 20) {
    return '用户名长度需要在 3-20 个字符之间';
  }

  if (!emailRegex.test(String(email).trim())) {
    return '邮箱格式不正确';
  }

  if (String(password).length < 6) {
    return '密码长度至少为 6 位';
  }

  return null;
}

// 从环境变量中获取 JWT 密钥
function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    // 开发环境兜底，正式环境必须配置 JWT_SECRET
    return 'dev-jwt-secret-change-me';
  }
  return secret;
}

async function register(req, res) {
  try {
    const { username, email, password } = req.body || {};

    // 参数校验
    const error = validateRegisterInput(username, email, password);
    if (error) {
      return res.status(400).json({ message: error });
    }

    // 检查用户名是否已存在
    const existingByUsername = await findUserByUsername(username);
    if (existingByUsername) {
      return res.status(400).json({ message: '用户名已被占用' });
    }

    // 检查邮箱是否已存在
    const existingByEmail = await findUserByEmail(email);
    if (existingByEmail) {
      return res.status(400).json({ message: '邮箱已被注册' });
    }

    // 使用 bcrypt 对密码进行加密
    const passwordHash = await bcrypt.hash(password, 10);

    // 创建用户
    const newUser = await createUser({
      username: String(username).trim(),
      email: String(email).trim(),
      passwordHash
    });

    return res.status(201).json({
      message: '注册成功',
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        avatar: newUser.avatar,
        created_at: newUser.created_at
      }
    });
  } catch (err) {
    console.error('注册接口异常：', err);
    return res.status(500).json({ message: '服务器内部错误' });
  }
}

async function login(req, res) {
  try {
    const { username, password } = req.body || {};

    if (!username || !password) {
      return res.status(400).json({ message: '用户名和密码均为必填项' });
    }

    const user = await findUserByUsername(username);
    if (!user) {
      // 不暴露具体是用户名不存在还是密码错误
      return res.status(400).json({ message: '用户名或密码错误' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({ message: '用户名或密码错误' });
    }

    const secret = getJwtSecret();

    // 生成 JWT，默认有效期 7 天
    const token = jwt.sign(
      {
        id: user.id,
        username: user.username
      },
      secret,
      { expiresIn: '7d' }
    );

    return res.json({
      message: '登录成功',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        avatar: user.avatar,
        created_at: user.created_at
      }
    });
  } catch (err) {
    console.error('登录接口异常：', err);
    return res.status(500).json({ message: '服务器内部错误' });
  }
}

module.exports = {
  register,
  login
};

