export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  roleId: string;
  bossId: string | null;
  availableVacationDays: number;
};

export type Role = {
  id: string;
  name: string;
};

export type VacationRequest = {
  id: string;
  userId: string;
  user: User;
  type: 'VACATION';
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  currentApproverId: string | null;
  currentApprover: User | null;
  targetRoleId: string | null;
  targetRole: Role | null;
  vacationDetail?: VacationDetail;
  logs?: RequestLog[];
  createdAt: string;
  updatedAt: string;
};

export type MoneyAdvanceRequest = {
  id: string;
  userId: string;
  user: User;
  type: 'MONEY_ADVANCE';
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  currentApproverId: string | null;
  currentApprover: User | null;
  targetRoleId: string | null;
  targetRole: Role | null;
  moneyAdvanceDetail?: MoneyAdvanceDetail;
  logs?: RequestLog[];
  createdAt: string;
  updatedAt: string;
};

export type VacationDetail = {
  id: string;
  requestId: string;
  startDate: string;
  endDate: string;
  totalDays: number;
};

export type MoneyAdvanceDetail = {
  id: string;
  requestId: string;
  amount: number;
  reason: string;
};

export type RequestLog = {
  id: string;
  requestId: string;
  actionById: string;
  actionBy: User;
  action: 'SUBMITTED' | 'APPROVED' | 'REJECTED';
  comments: string | null;
  createdAt: string;
};

export type LoginResponse = {
  access_token: string;
  user: User;
};

export type CreateVacationRequest = {
  startDate: string;
  endDate: string;
  comments?: string;
};

export type CreateMoneyAdvanceRequest = {
  amount: number;
  reason: string;
  comments?: string;
};

export type ApproveRequest = {
  comments?: string;
};

export type DashboardStats = {
  pending: number;
  approved: number;
  rejected: number;
  total: number;
};

export type PaginationMeta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type PaginatedResponse<T> = {
  data: T[];
  meta: PaginationMeta;
};