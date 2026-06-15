import api from './api';
import {
  VacationRequest,
  CreateVacationRequest,
  ApproveRequest,
  PaginatedResponse,
} from '../types';

export type VacationFilters = {
  page?: number;
  limit?: number;
  status?: string;
  startDateFrom?: string;
  endDateTo?: string;
  search?: string;
};

export const vacationService = {
  async getAll(filters?: VacationFilters): Promise<PaginatedResponse<VacationRequest>> {
    const { data } = await api.get<PaginatedResponse<VacationRequest>>('/vacation-requests', {
      params: filters,
    });
    return data;
  },

  async getMyRequests(filters?: VacationFilters): Promise<PaginatedResponse<VacationRequest>> {
    const { data } = await api.get<PaginatedResponse<VacationRequest>>(
      '/vacation-requests/my-requests',
      { params: filters },
    );
    return data;
  },

  async getPending(filters?: VacationFilters): Promise<PaginatedResponse<VacationRequest>> {
    const { data } = await api.get<PaginatedResponse<VacationRequest>>(
      '/vacation-requests/pending',
      { params: filters },
    );
    return data;
  },

  async getById(id: string): Promise<VacationRequest> {
    const { data } = await api.get<VacationRequest>(`/vacation-requests/${id}`);
    return data;
  },

  async create(request: CreateVacationRequest): Promise<VacationRequest> {
    const { data } = await api.post<VacationRequest>('/vacation-requests', request);
    return data;
  },

  async approve(id: string, approveData: ApproveRequest): Promise<VacationRequest> {
    const { data } = await api.post<VacationRequest>(
      `/vacation-requests/${id}/approve`,
      approveData,
    );
    return data;
  },

  async reject(id: string, rejectData: ApproveRequest): Promise<VacationRequest> {
    const { data } = await api.post<VacationRequest>(
      `/vacation-requests/${id}/reject`,
      rejectData,
    );
    return data;
  },

  async getLogs(id: string) {
    const { data } = await api.get(`/vacation-requests/${id}/logs`);
    return data;
  },
};