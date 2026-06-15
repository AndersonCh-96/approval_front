import { create } from 'zustand';
import { VacationRequest, MoneyAdvanceRequest, PaginationMeta } from '../types';
import { vacationService, VacationFilters } from '../services/vacation.service';
import { moneyAdvanceService, MoneyAdvanceFilters } from '../services/money-advance.service';

type RequestState = {
  vacationRequests: VacationRequest[];
  moneyAdvanceRequests: MoneyAdvanceRequest[];
  pendingVacations: VacationRequest[];
  pendingMoneyAdvances: VacationRequest[];
  vacayMeta: PaginationMeta | null;
  moneyMeta: PaginationMeta | null;
  isLoading: boolean;
  error: string | null;

  fetchVacationRequests: (filters?: VacationFilters) => Promise<void>;
  fetchMoneyAdvanceRequests: (filters?: MoneyAdvanceFilters) => Promise<void>;
  fetchPendingVacations: (filters?: VacationFilters) => Promise<void>;
  fetchPendingMoneyAdvances: (filters?: MoneyAdvanceFilters) => Promise<void>;
  createVacationRequest: (data: { startDate: string; endDate: string; comments?: string }) => Promise<void>;
  createMoneyAdvanceRequest: (data: { amount: number; reason: string; comments?: string }) => Promise<void>;
  approveVacation: (id: string, comments?: string) => Promise<void>;
  rejectVacation: (id: string, comments: string) => Promise<void>;
  approveMoneyAdvance: (id: string, comments?: string) => Promise<void>;
  rejectMoneyAdvance: (id: string, comments: string) => Promise<void>;
  clearError: () => void;
};

export const useRequestStore = create<RequestState>((set, get) => ({
  vacationRequests: [],
  moneyAdvanceRequests: [],
  pendingVacations: [],
  pendingMoneyAdvances: [],
  vacayMeta: null,
  moneyMeta: null,
  isLoading: false,
  error: null,

  fetchVacationRequests: async (filters) => {
    set({ isLoading: true, error: null });
    try {
      const result = await vacationService.getAll(filters);
      set({ vacationRequests: result.data, vacayMeta: result.meta, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  fetchMoneyAdvanceRequests: async (filters) => {
    set({ isLoading: true, error: null });
    try {
      const result = await moneyAdvanceService.getAll(filters);
      set({ moneyAdvanceRequests: result.data, moneyMeta: result.meta, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  fetchPendingVacations: async (filters) => {
    set({ isLoading: true, error: null });
    try {
      const result = await vacationService.getPending(filters);
      set({ pendingVacations: result.data, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  fetchPendingMoneyAdvances: async (filters) => {
    set({ isLoading: true, error: null });
    try {
      const result = await moneyAdvanceService.getPending(filters);
      set({ pendingMoneyAdvances: result.data, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  createVacationRequest: async (data) => {
    set({ isLoading: true, error: null });
    try {
      await vacationService.create(data);
      await get().fetchVacationRequests();
      await get().fetchPendingVacations();
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  createMoneyAdvanceRequest: async (data) => {
    set({ isLoading: true, error: null });
    try {
      await moneyAdvanceService.create(data);
      await get().fetchMoneyAdvanceRequests();
      await get().fetchPendingMoneyAdvances();
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  approveVacation: async (id: string, comments?: string) => {
    set({ isLoading: true, error: null });
    try {
      await vacationService.approve(id, { comments });
      await get().fetchPendingVacations();
      await get().fetchVacationRequests();
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  rejectVacation: async (id: string, comments: string) => {
    set({ isLoading: true, error: null });
    try {
      await vacationService.reject(id, { comments });
      await get().fetchPendingVacations();
      await get().fetchVacationRequests();
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  approveMoneyAdvance: async (id: string, comments?: string) => {
    set({ isLoading: true, error: null });
    try {
      await moneyAdvanceService.approve(id, { comments });
      await get().fetchPendingMoneyAdvances();
      await get().fetchMoneyAdvanceRequests();
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  rejectMoneyAdvance: async (id: string, comments: string) => {
    set({ isLoading: true, error: null });
    try {
      await moneyAdvanceService.reject(id, { comments });
      await get().fetchPendingMoneyAdvances();
      await get().fetchMoneyAdvanceRequests();
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));