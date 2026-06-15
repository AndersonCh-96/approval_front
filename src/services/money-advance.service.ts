import api from './api';
import {
  MoneyAdvanceRequest,
  CreateMoneyAdvanceRequest,
  ApproveRequest,
  PaginatedResponse,
} from '../types';

export type MoneyAdvanceFilters = {
  page?: number;
  limit?: number;
  status?: string;
  amountMin?: number;
  amountMax?: number;
  search?: string;
};

export const moneyAdvanceService = {
  async getAll(filters?: MoneyAdvanceFilters): Promise<PaginatedResponse<MoneyAdvanceRequest>> {
    const { data } = await api.get<PaginatedResponse<MoneyAdvanceRequest>>(
      '/money-advance-requests',
      { params: filters },
    );
    return data;
  },

  async getMyRequests(filters?: MoneyAdvanceFilters): Promise<PaginatedResponse<MoneyAdvanceRequest>> {
    const { data } = await api.get<PaginatedResponse<MoneyAdvanceRequest>>(
      '/money-advance-requests/my-requests',
      { params: filters },
    );
    return data;
  },

  async getPending(filters?: MoneyAdvanceFilters): Promise<PaginatedResponse<MoneyAdvanceRequest>> {
    const { data } = await api.get<PaginatedResponse<MoneyAdvanceRequest>>(
      '/money-advance-requests/pending',
      { params: filters },
    );
    return data;
  },

  async getById(id: string): Promise<MoneyAdvanceRequest> {
    const { data } = await api.get<MoneyAdvanceRequest>(`/money-advance-requests/${id}`);
    return data;
  },

  async create(request: CreateMoneyAdvanceRequest): Promise<MoneyAdvanceRequest> {
    const { data } = await api.post<MoneyAdvanceRequest>('/money-advance-requests', request);
    return data;
  },

  async approve(id: string, approveData: ApproveRequest): Promise<MoneyAdvanceRequest> {
    const { data } = await api.post<MoneyAdvanceRequest>(
      `/money-advance-requests/${id}/approve`,
      approveData,
    );
    return data;
  },

  async reject(id: string, rejectData: ApproveRequest): Promise<MoneyAdvanceRequest> {
    const { data } = await api.post<MoneyAdvanceRequest>(
      `/money-advance-requests/${id}/reject`,
      rejectData,
    );
    return data;
  },

  async getLogs(id: string) {
    const { data } = await api.get(`/money-advance-requests/${id}/logs`);
    return data;
  },
};