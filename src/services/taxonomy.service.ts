import { apiClient } from "@/lib/api-client";

export interface Category {
  id: string | number;
  name: string;
  categoryName?: string;
  description?: string;
  isActive?: boolean;
}

export interface Tag {
  id: string | number;
  name: string;
  tagName?: string;
  description?: string;
  questionCount?: number;
}

export type CategoryItem = Category;
export type TagItem = Tag;

export interface CreateTagRequest {
  name?: string;
  tagName?: string;
  description?: string;
}

export interface CreateCategoryRequest {
  name?: string;
  categoryName?: string;
  description?: string;
  isActive?: boolean;
}

export const taxonomyService = {
  // GET /api/v1/categories
  async getCategories(): Promise<Category[]> {
    const data = await apiClient.get<
      Category[] | { payload?: Category[]; data?: Category[]; content?: Category[] }
    >("/categories");

    if (Array.isArray(data)) return data;
    const obj = data as { payload?: Category[]; data?: Category[]; content?: Category[] };
    if (Array.isArray(obj?.payload)) return obj.payload;
    if (Array.isArray(obj?.data)) return obj.data;
    if (Array.isArray(obj?.content)) return obj.content;
    return [];
  },

  // GET /api/v1/tags
  async getTags(): Promise<Tag[]> {
    const data = await apiClient.get<
      Tag[] | { payload?: Tag[]; data?: Tag[]; content?: Tag[] }
    >("/tags");

    if (Array.isArray(data)) return data;
    const obj = data as { payload?: Tag[]; data?: Tag[]; content?: Tag[] };
    if (Array.isArray(obj?.payload)) return obj.payload;
    if (Array.isArray(obj?.data)) return obj.data;
    if (Array.isArray(obj?.content)) return obj.content;
    return [];
  },

  // GET /api/v1/tags/{id}
  async getTagById(tagId: string | number): Promise<Tag> {
    return apiClient.get<Tag>(`/tags/${tagId}`);
  },

  // POST /api/v1/tags
  async createTag(body: CreateTagRequest): Promise<Tag> {
    const payload = {
      name: body.name || body.tagName,
      tagName: body.tagName || body.name,
      description: body.description,
    };
    return apiClient.post<Tag>("/tags", payload);
  },

  // GET /api/v1/categories/{id}
  async getCategoryById(categoryId: string | number): Promise<Category> {
    return apiClient.get<Category>(`/categories/${categoryId}`);
  },

  // POST /api/v1/categories
  async createCategory(body: CreateCategoryRequest): Promise<Category> {
    const payload = {
      name: body.name || body.categoryName,
      categoryName: body.categoryName || body.name,
      description: body.description,
      isActive: body.isActive ?? true,
    };
    return apiClient.post<Category>("/categories", payload);
  },
};

export default taxonomyService;
