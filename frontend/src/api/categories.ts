// 分类相关 API
import http from './http';

export interface CategoryItem {
  id: number;
  name: string;
  description: string | null;
}

export interface CategoryListResponse {
  list: CategoryItem[];
}

export function getCategoryList(): Promise<CategoryListResponse> {
  return http.get<CategoryListResponse>('/categories').then((res) => res.data);
}
