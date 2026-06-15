import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ColumnDef } from '@tanstack/react-table';
import { Eye, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import DataTable from '../../components/ui/DataTable';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Modal from '../../components/ui/Modal';
import Textarea from '../../components/ui/Textarea';
import { useAuthStore } from '../../stores/authStore';
import { useRequestStore } from '../../stores/requestStore';
import { moneyAdvanceService, MoneyAdvanceFilters } from '../../services/money-advance.service';
import { createMoneyAdvanceSchema, MoneyAdvanceFormData } from '../../schemas/request.schema';
import { MoneyAdvanceRequest, PaginationMeta } from '../../types';

export default function MoneyAdvanceList() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { moneyAdvanceRequests, moneyMeta, fetchMoneyAdvanceRequests, isLoading } = useRequestStore();
  const { createMoneyAdvanceRequest } = useRequestStore();
  const [myRequests, setMyRequests] = useState<MoneyAdvanceRequest[]>([]);
  const [myMeta, setMyMeta] = useState<PaginationMeta | null>(null);
  const [filters, setFilters] = useState<MoneyAdvanceFilters>({ page: 1, limit: 10 });
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<MoneyAdvanceFormData>({
    resolver: zodResolver(createMoneyAdvanceSchema),
  });

  const canCreate = user?.role?.name !== 'Admin';

  const canViewAll = user?.role?.name === 'Admin' || user?.role?.name === 'Contador';

  useEffect(() => {
    if (canViewAll) {
      fetchMoneyAdvanceRequests(filters);
    }
    loadMyRequests();
  }, []);

  const loadMyRequests = async (page = 1) => {
    try {
      const result = await moneyAdvanceService.getMyRequests({ page, limit: 10 });
      setMyRequests(result.data);
      setMyMeta(result.meta);
    } catch {
      // silently fail
    }
  };

  const handleAllPaginationChange = useCallback((page: number, limit: number) => {
    const newFilters = { ...filters, page, limit };
    setFilters(newFilters);
    fetchMoneyAdvanceRequests(newFilters);
  }, [filters, fetchMoneyAdvanceRequests]);

  const handleMyPaginationChange = useCallback((page: number) => {
    loadMyRequests(page);
  }, []);

  const handleFilterChange = (key: string, value: string) => {
    const newFilters = { ...filters, [key]: value || undefined, page: 1 };
    setFilters(newFilters);
    fetchMoneyAdvanceRequests(newFilters);
  };

  const onSubmit = async (data: MoneyAdvanceFormData) => {
    try {
      await createMoneyAdvanceRequest(data);
      toast.success('Solicitud creada');
      setIsCreateModalOpen(false);
      reset();
      loadMyRequests();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Error al crear solicitud');
    }
  };

  const columns: ColumnDef<MoneyAdvanceRequest, any>[] = [
    {
      accessorKey: 'user.name',
      header: 'Empleado',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
            <span className="text-sm font-medium text-purple-700">
              {row.original.user?.name?.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <p className="font-medium text-slate-800">{row.original.user?.name}</p>
            <p className="text-xs text-slate-500">
              ${row.original.moneyAdvanceDetail?.amount}
            </p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'moneyAdvanceDetail.reason',
      header: 'Motivo',
      cell: ({ row }) => (
        <span className="text-sm text-slate-600 truncate max-w-xs block">
          {row.original.moneyAdvanceDetail?.reason || '-'}
        </span>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Estado',
      cell: ({ row }) => (
        <Badge
          variant={
            row.original.status === 'APPROVED'
              ? 'success'
              : row.original.status === 'REJECTED'
              ? 'danger'
              : 'warning'
          }
        >
          {row.original.status}
        </Badge>
      ),
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(`/adelantos/${row.original.id}`)}
        >
          <Eye className="w-4 h-4 mr-1" />
          Ver
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Adelantos</h1>
          <p className="text-slate-500 mt-1">Solicitudes de adelantos de dinero</p>
        </div>
        {canCreate && (
          <Button onClick={() => setIsCreateModalOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Nueva Solicitud
          </Button>
        )}
      </div>

      {canViewAll && (
        <Card>
          <div className="flex items-center gap-3 mb-4">
            <Select
              options={[
                { value: '', label: 'Todos los estados' },
                { value: 'PENDING', label: 'Pendientes' },
                { value: 'APPROVED', label: 'Aprobadas' },
                { value: 'REJECTED', label: 'Rechazadas' },
              ]}
              className="w-36 flex-shrink-0"
              onChange={(e) => handleFilterChange('status', e.target.value)}
            />
            <Input
              type="number"
              placeholder="Monto min"
              className="w-28 flex-shrink-0"
              onChange={(e) => handleFilterChange('amountMin', e.target.value)}
            />
            <Input
              type="number"
              placeholder="Monto max"
              className="w-28 flex-shrink-0"
              onChange={(e) => handleFilterChange('amountMax', e.target.value)}
            />
            <Input
              placeholder="Buscar empleado..."
              className="flex-1 min-w-0"
              onChange={(e) => handleFilterChange('search', e.target.value)}
            />
          </div>

          <DataTable
            columns={columns}
            data={moneyAdvanceRequests}
            isLoading={isLoading}
            paginationMeta={moneyMeta}
            onPaginationChange={handleAllPaginationChange}
          />
        </Card>
      )}

      <Card title="Mis Solicitudes">
        <DataTable
          columns={columns}
          data={myRequests}
          paginationMeta={myMeta}
          onPaginationChange={handleMyPaginationChange}
          pageSize={10}
        />
      </Card>

      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => { setIsCreateModalOpen(false); reset(); }}
        title="Nueva Solicitud de Adelanto"
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => { setIsCreateModalOpen(false); reset(); }}>
              Cancelar
            </Button>
          </div>
        }
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            id="amount"
            type="number"
            label="Monto ($)"
            placeholder="Ej: 500"
            error={errors.amount?.message}
            {...register('amount', { valueAsNumber: true })}
          />
          <Textarea
            id="reason"
            label="Motivo"
            placeholder="Describe el motivo..."
            rows={3}
            error={errors.reason?.message}
            {...register('reason')}
          />
          <Textarea
            id="comments"
            label="Comentarios (opcional)"
            rows={2}
            {...register('comments')}
          />
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
            <p className="text-sm text-amber-800">
              <strong>Nota:</strong> Máximo <strong>$800</strong> por solicitud.
            </p>
          </div>
          <div className="flex justify-end">
            <Button type="submit" isLoading={isLoading}>
              Crear Solicitud
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}