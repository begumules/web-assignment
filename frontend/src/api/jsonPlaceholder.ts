import axios from "axios";
import type { User, Post } from "../types";

const api = axios.create({ baseURL: "https://jsonplaceholder.typicode.com" });

export const UsersApi = {
  list: async (): Promise<User[]> => (await api.get<User[]>("/users")).data,
  create: async (u: Omit<User, "id">): Promise<User> =>
    ({ ...(await api.post<User>("/users", u)).data, id: Math.floor(Math.random()*100000) }),
  update: async (id: number, u: Partial<User>): Promise<User> =>
    ({ ...(await api.put<User>(`/users/${id}`, u)).data, id }),
  remove: async (id: number): Promise<void> => { await api.delete(`/users/${id}`); },
};

export const PostsApi = {
  list: async (): Promise<Post[]> => (await api.get<Post[]>("/posts")).data,
  create: async (p: Omit<Post, "id">): Promise<Post> =>
    ({ ...(await api.post<Post>("/posts", p)).data, id: Math.floor(Math.random()*100000) }),
  update: async (id: number, p: Partial<Post>): Promise<Post> =>
    ({ ...(await api.put<Post>(`/posts/${id}`, p)).data, id }),
  remove: async (id: number): Promise<void> => { await api.delete(`/posts/${id}`); },
};
