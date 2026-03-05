// 文章相关 API
import http from './http';

export interface PostListItem {
  id: number;
  title: string;
  content: string;
  cover: string | null;
  category_id: number | null;
  category_name: string | null;
  tags: string[] | null;
  author_id: number;
  author_username: string | null;
  views: number;
  created_at: string;
  updated_at: string;
}

export interface PostListResponse {
  list: PostListItem[];
  total: number;
  page: number;
  pageSize: number;
}

export interface PostListParams {
  page?: number;
  pageSize?: number;
  category?: number | null;
  keyword?: string | null;
}

export function getPostList(params: PostListParams = {}): Promise<PostListResponse> {
  const searchParams = new URLSearchParams();
  if (params.page != null) searchParams.set('page', String(params.page));
  if (params.pageSize != null) searchParams.set('pageSize', String(params.pageSize));
  if (params.category != null && params.category !== '') searchParams.set('category', String(params.category));
  if (params.keyword != null && params.keyword !== '') searchParams.set('keyword', params.keyword);
  const query = searchParams.toString();
  return http.get<PostListResponse>(`/posts${query ? `?${query}` : ''}`).then((res) => res.data);
}
