import api from './api';
import { User } from '../types';

export const usersService = {
  async getAll(): Promise<User[]> {
    const { data } = await api.get<User[]>('/users');
    return data;
  },

  async getById(id: string): Promise<User> {
    const { data } = await api.get<User>(`/users/${id}`);
    return data;
  },

  async getSubordinates(id: string): Promise<User[]> {
    const { data } = await api.get<User[]>(`/users/${id}/subordinates`);
    return data;
  },

  async create(userData: {
    name: string;
    email: string;
    password: string;
    roleId?: string;
    bossId?: string;
    availableVacationDays?: number;
  }): Promise<User> {
    const { data } = await api.post<User>('/users', userData);
    return data;
  },

  async update(id: string, userData: {
    name?: string;
    email?: string;
    password?: string;
    roleId?: string;
    bossId?: string;
    availableVacationDays?: number;
  }): Promise<User> {
    const { data } = await api.patch<User>(`/users/${id}`, userData);
    return data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/users/${id}`);
  },
};