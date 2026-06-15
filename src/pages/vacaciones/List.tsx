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
import { vacationService, VacationFilters } from '../../services/vacation.service';
import { createVacationSchema, VacationFormData } from '../../schemas/request.schema';
import { VacationRequest, PaginationMeta } from '../../types';

export default function VacationList() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { vacationRequests, vacayMeta, fetchVacationRequests, isLoading } = useRequestStore();
  const { createVacationRequest } = useRequestStore();
  const [myRequests, setMyRequests] = useState<VacationRequest[]>([]);
  const [myMeta, setMyMeta] = useState<PaginationMeta | null>(null);
  const [myPage, setMyPage] = useState(1);
  const [filters, setFilters] = useState<VacationFilters>({ page: 1, limit: 10 });
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<VacationFormData>({
    resolver: zodResolver(createVacationSchema),
  });

  const canCreate = user?.role?.name !== 'Admin';

  const canViewAll = user?.role?.name === 'Admin' || user?.role?.name === 'RRHH';

  useEffect(() => {
    if (canViewAll) {
      fetchVacationRequests(filters);
    }
    loadMyRequests();
  }, []);

  const loadMyRequests = async (page = 1) => {
    try {
      const result = await vacationService.getMyRequests({ page, limit: 10 });
      setMyRequests(result.data);
      setMyMeta(result.meta);
    } catch {
      // silently fail
    }
  };

  const handleAllPaginationChange = useCallback((page: number, limit: number) => {
    const newFilters = { ...filters, page, limit };
    setFilters(newFilters);
    fetchVacationRequests(newFilters);
  }, [filters, fetchVacationRequests]);

  const handleMyPaginationChange = useCallback((page: number) => {
    setMyPage(page);
    loadMyRequests(page);
  }, []);

  const handleFilterChange = (key: string, value: string) => {
    const newFilters = { ...filters, [key]: value || undefined, page: 1 };
    setFilters(newFilters);
    fetchVacationRequests(newFilters);
  };

  const onSubmit = async (data: VacationFormData) => {
    try {
      await createVacationRequest(data);
      toast.success('Solicitud creada');
      setIsCreateModalOpen(false);
      reset();
      loadMyRequests();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Error al crear solicitud');
    }
  };

  const columns: ColumnDef<VacationRequest, any>[] = [
    {
      accessorKey: 'user.name',
      header: 'Empleado',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
            <span className="text-sm font-medium text-primary-700">
              {row.original.user?.name?.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <p className="font-medium text-slate-800">{row.original.user?.name}</p>
            <p className="text-xs text-slate-500">
              {row.original.vacationDetail?.totalDays} días
            </p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'vacationDetail',
      header: 'Fechas',
      cell: ({ row }) => (
        <span className="text-sm text-slate-600">
          {row.original.vacationDetail
            ? `${row.original.vacationDetail.startDate} → ${row.original.vacationDetail.endDate}`
            : '-'}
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
          onClick={() => navigate(`/vacaciones/${row.original.id}`)}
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
          <h1 className="text-2xl font-bold text-slate-800">Vacaciones</h1>
          <p className="text-slate-500 mt-1">Solicitudes de vacaciones</p>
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
              type="date"
              placeholder="Desde"
              className="w-36 flex-shrink-0"
              onChange={(e) => handleFilterChange('startDateFrom', e.target.value)}
            />
            <Input
              type="date"
              placeholder="Hasta"
              className="w-36 flex-shrink-0"
              onChange={(e) => handleFilterChange('endDateTo', e.target.value)}
            />
            <Input
              placeholder="Buscar empleado..."
              className="flex-1 min-w-0"
              onChange={(e) => handleFilterChange('search', e.target.value)}
            />
          </div>

          <DataTable
            columns={columns}
            data={vacationRequests}
            isLoading={isLoading}
            paginationMeta={vacayMeta}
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
        title="Nueva Solicitud de Vacaciones"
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
            id="startDate"
            type="date"
            label="Fecha de Inicio"
            error={errors.startDate?.message}
            {...register('startDate')}
          />
          <Input
            id="endDate"
            type="date"
            label="Fecha de Fin"
            error={errors.endDate?.message}
            {...register('endDate')}
          />
          <Textarea
            id="comments"
            label="Comentarios (opcional)"
            rows={3}
            {...register('comments')}
          />
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
            <p className="text-sm text-amber-800">
              <strong>Nota:</strong> Máximo 7 días. Disponibles: <strong>{user?.availableVacationDays}</strong>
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