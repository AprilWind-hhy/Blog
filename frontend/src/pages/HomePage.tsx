import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPostList, PostListItem } from '../api/posts';
import { getCategoryList, CategoryItem } from '../api/categories';

const PAGE_SIZE = 10;

function formatDate(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return iso;
  }
}

const HomePage: React.FC = () => {
  const [list, setList] = useState<PostListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [keyword, setKeyword] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  // 加载分类列表（仅首次）
  useEffect(() => {
    getCategoryList()
      .then((data) => setCategories(data.list || []))
      .catch(() => setCategories([]));
  }, []);

  // 根据分页、分类、关键词拉取文章列表
  useEffect(() => {
    setLoading(true);
    getPostList({
      page,
      pageSize: PAGE_SIZE,
      category: categoryId ?? undefined,
      keyword: keyword || undefined
    })
      .then((data) => {
        setList(data.list || []);
        setTotal(data.total || 0);
      })
      .catch(() => {
        setList([]);
        setTotal(0);
      })
      .finally(() => setLoading(false));
  }, [page, categoryId, keyword]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setKeyword(searchInput.trim());
    setPage(1);
  };

  const selectCategory = (id: number | null) => {
    setCategoryId(id);
    setPage(1);
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const hasPrev = page > 1;
  const hasNext = page < totalPages;

  return (
    <div>
      <h1>首页 - 文章列表</h1>

      {/* 搜索框 */}
      <form onSubmit={handleSearch} style={{ marginBottom: 16 }}>
        <input
          type="text"
          placeholder="搜索标题或内容"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <button type="submit">搜索</button>
      </form>

      {/* 分类标签 */}
      <div style={{ marginBottom: 16 }}>
        <button
          type="button"
          onClick={() => selectCategory(null)}
          style={{ fontWeight: categoryId === null ? 'bold' : 'normal', marginRight: 8 }}
        >
          全部
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => selectCategory(c.id)}
            style={{ fontWeight: categoryId === c.id ? 'bold' : 'normal', marginRight: 8 }}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* 列表 */}
      {loading ? (
        <p>加载中...</p>
      ) : list.length === 0 ? (
        <p>暂无文章</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {list.map((item) => (
            <li key={item.id} style={{ borderBottom: '1px solid #eee', padding: '12px 0' }}>
              <Link to={`/post/${item.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                  {item.cover && (
                    <img
                      src={item.cover}
                      alt=""
                      style={{ width: 120, height: 80, objectFit: 'cover', flexShrink: 0 }}
                    />
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h3 style={{ margin: '0 0 8px' }}>{item.title}</h3>
                    <div style={{ color: '#666', fontSize: 14 }}>
                      {item.category_name && <span>分类：{item.category_name}</span>}
                      {item.category_name && item.author_username && ' · '}
                      {item.author_username && <span>作者：{item.author_username}</span>}
                      {' · '}
                      <span>{formatDate(item.created_at)}</span>
                      {' · '}
                      <span>浏览 {item.views}</span>
                    </div>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {/* 分页 */}
      {totalPages > 1 && (
        <div style={{ marginTop: 24, display: 'flex', alignItems: 'center', gap: 8 }}>
          <button type="button" disabled={!hasPrev} onClick={() => setPage((p) => p - 1)}>
            上一页
          </button>
          <span>
            第 {page} / {totalPages} 页，共 {total} 条
          </span>
          <button type="button" disabled={!hasNext} onClick={() => setPage((p) => p + 1)}>
            下一页
          </button>
        </div>
      )}
    </div>
  );
};

export default HomePage;
