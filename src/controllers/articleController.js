// 文章相关控制器：增删改查

const {
  createArticle,
  getArticleById,
  incrementArticleViews,
  updateArticleById,
  deleteArticleById,
  listArticles
} = require('../models/article');

// 创建文章（需要登录）
async function createPost(req, res) {
  try {
    const { title, content, category, tags, cover } = req.body || {};

    if (!title || !content) {
      return res.status(400).json({ message: '标题和内容为必填项' });
    }

    const authorId = req.user?.id;
    if (!authorId) {
      return res.status(401).json({ message: '未登录或登录状态无效' });
    }

    let parsedTags = null;
    if (Array.isArray(tags)) {
      parsedTags = tags;
    } else if (typeof tags === 'string' && tags.trim()) {
      parsedTags = tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
    }

    // 这里将 category 理解为分类 ID（对应 articles 表的 category_id 字段）
    const categoryId = category ? Number(category) : null;

    const article = await createArticle({
      title,
      content,
      cover: cover || null,
      categoryId: Number.isNaN(categoryId) ? null : categoryId,
      tags: parsedTags,
      authorId
    });

    return res.status(201).json({
      message: '文章创建成功',
      article
    });
  } catch (err) {
    console.error('创建文章接口异常：', err);
    return res.status(500).json({ message: '服务器内部错误' });
  }
}

// 获取文章列表
async function getPostList(req, res) {
  try {
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 10;
    const category = req.query.category;
    const keyword = req.query.keyword ? String(req.query.keyword).trim() : null;

    const safePage = page > 0 ? page : 1;
    const safePageSize = pageSize > 0 && pageSize <= 100 ? pageSize : 10;

    const categoryId = category ? Number(category) : null;

    const { list, total } = await listArticles({
      page: safePage,
      pageSize: safePageSize,
      categoryId: Number.isNaN(categoryId) ? null : categoryId,
      keyword
    });

    // 将 JSON 字符串格式的标签解析为数组
    const mappedList = list.map((item) => {
      let parsedTags = null;
      if (item.tags) {
        try {
          parsedTags = JSON.parse(item.tags);
        } catch (e) {
          parsedTags = item.tags;
        }
      }

      return {
        ...item,
        tags: parsedTags
      };
    });

    return res.json({
      list: mappedList,
      total,
      page: safePage,
      pageSize: safePageSize
    });
  } catch (err) {
    console.error('获取文章列表接口异常：', err);
    return res.status(500).json({ message: '服务器内部错误' });
  }
}

// 获取文章详情，并将浏览次数 +1
async function getPostDetail(req, res) {
  try {
    const id = Number(req.params.id);
    if (!id || Number.isNaN(id)) {
      return res.status(400).json({ message: '文章 ID 不合法' });
    }

    const article = await getArticleById(id);
    if (!article) {
      return res.status(404).json({ message: '文章不存在' });
    }

    await incrementArticleViews(id);

    let parsedTags = null;
    if (article.tags) {
      try {
        parsedTags = JSON.parse(article.tags);
      } catch (e) {
        parsedTags = article.tags;
      }
    }

    return res.json({
      ...article,
      views: article.views + 1,
      tags: parsedTags
    });
  } catch (err) {
    console.error('获取文章详情接口异常：', err);
    return res.status(500).json({ message: '服务器内部错误' });
  }
}

// 更新文章（需要登录且只能更新自己的文章）
async function updatePost(req, res) {
  try {
    const id = Number(req.params.id);
    if (!id || Number.isNaN(id)) {
      return res.status(400).json({ message: '文章 ID 不合法' });
    }

    const authorId = req.user?.id;
    if (!authorId) {
      return res.status(401).json({ message: '未登录或登录状态无效' });
    }

    const { title, content, category, tags, cover } = req.body || {};

    let parsedTags = undefined;
    if (Array.isArray(tags)) {
      parsedTags = tags;
    } else if (typeof tags === 'string' && tags.trim()) {
      parsedTags = tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
    }

    const categoryId = category ? Number(category) : undefined;

    const success = await updateArticleById(id, authorId, {
      title,
      content,
      cover,
      category: Number.isNaN(categoryId) ? undefined : categoryId,
      tags: parsedTags
    });

    if (!success) {
      return res.status(403).json({ message: '无权操作该文章或文章不存在' });
    }

    const updated = await getArticleById(id);

    let parsedUpdatedTags = null;
    if (updated && updated.tags) {
      try {
        parsedUpdatedTags = JSON.parse(updated.tags);
      } catch (e) {
        parsedUpdatedTags = updated.tags;
      }
    }

    return res.json({
      message: '文章更新成功',
      article: updated
        ? {
            ...updated,
            tags: parsedUpdatedTags
          }
        : null
    });
  } catch (err) {
    console.error('更新文章接口异常：', err);
    return res.status(500).json({ message: '服务器内部错误' });
  }
}

// 删除文章（需要登录且只能删除自己的文章）
async function deletePost(req, res) {
  try {
    const id = Number(req.params.id);
    if (!id || Number.isNaN(id)) {
      return res.status(400).json({ message: '文章 ID 不合法' });
    }

    const authorId = req.user?.id;
    if (!authorId) {
      return res.status(401).json({ message: '未登录或登录状态无效' });
    }

    const success = await deleteArticleById(id, authorId);
    if (!success) {
      return res.status(403).json({ message: '无权操作该文章或文章不存在' });
    }

    return res.json({ message: '文章已删除' });
  } catch (err) {
    console.error('删除文章接口异常：', err);
    return res.status(500).json({ message: '服务器内部错误' });
  }
}

module.exports = {
  createPost,
  getPostList,
  getPostDetail,
  updatePost,
  deletePost
};

