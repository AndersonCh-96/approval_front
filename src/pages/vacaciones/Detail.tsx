import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, X, Clock, User, Calendar, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import Textarea from '../../components/ui/Textarea';
import { useForm } from 'react-hook-form';
import { useAuthStore } from '../../stores/authStore';
import { useRequestStore } from '../../stores/requestStore';
import { vacationService } from '../../services/vacation.service';
import { formatDate, formatDateTime } from '../../lib/utils';
import { VacationRequest, RequestLog } from '../../types';

export default function VacationDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { approveVacation, rejectVacation, isLoading } = useRequestStore();
  const [request, setRequest] = useState<VacationRequest | null>(null);
  const [logs, setLogs] = useState<RequestLog[]>([]);
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<{ comments: string }>();

  useEffect(() => {
    loadRequest();
  }, [id]);

  const loadRequest = async () => {
    try {
      const data = await vacationService.getById(id!);
      setRequest(data);
      const logsData = await vacationService.getLogs(id!);
      setLogs(logsData);
    } catch (error) {
      toast.error('Error cargando solicitud');
      navigate('/vacaciones');
    }
  };

  const canApprove = () => {
    if (!request || !user) return false;
    if (request.status !== 'PENDING') return false;

    const isCurrentApprover = request.currentApproverId === user.id;
    const isTargetRole = request.targetRoleId && (user.roleId || user.role?.id) === request.targetRoleId;

    return isCurrentApprover || isTargetRole;
  };

  const handleApprove = async () => {
    try {
      await approveVacation(request!.id);
      toast.success('Solicitud aprobada');
      loadRequest();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error al aprobar');
    }
  };

  const onSubmitReject = async (data: { comments: string }) => {
    try {
      await rejectVacation(request!.id, data.comments);
      toast.success('Solicitud rechazada');
      setIsRejectModalOpen(false);
      reset();
      loadRequest();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error al rechazar');
    }
  };

  if (!request) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/vacaciones')}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Volver
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <div className="flex items-start justify-between mb-6">
              <div>
                <h1 className="text-xl font-bold text-slate-800">Solicitud de Vacaciones</h1>
                <p className="text-sm text-slate-500 mt-1">
                  {request.user?.name} - {formatDate(request.createdAt)}
                </p>
              </div>
              <Badge variant={
                request.status === 'APPROVED' ? 'success' :
                request.status === 'REJECTED' ? 'danger' : 'warning'
              }>
                {request.status}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Fecha de Inicio</p>
                    <p className="font-medium text-slate-800">{formatDate(request.vacationDetail?.startDate)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Fecha de Fin</p>
                    <p className="font-medium text-slate-800">{formatDate(request.vacationDetail?.endDate)}</p>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Total de Días</p>
                    <p className="font-medium text-slate-800">{request.vacationDetail?.totalDays} días</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                    <User className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Aprobador Actual</p>
                    <p className="font-medium text-slate-800">
                      {request.currentApprover?.name || request.targetRole?.name || '-'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <Card title="Historial de Acciones">
            <div className="space-y-4">
              {logs.map((log, index) => (
                <div key={log.id} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      log.action === 'SUBMITTED' ? 'bg-blue-100 text-blue-600' :
                      log.action === 'APPROVED' ? 'bg-green-100 text-green-600' :
                      'bg-red-100 text-red-600'
                    }`}>
                      {log.action === 'SUBMITTED' ? <Clock className="w-4 h-4" /> :
                       log.action === 'APPROVED' ? <Check className="w-4 h-4" /> :
                       <X className="w-4 h-4" />}
                    </div>
                    {index < logs.length - 1 && <div className="w-0.5 h-full bg-slate-200 mt-1"></div>}
                  </div>
                  <div className="flex-1 pb-4">
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-slate-800">{log.actionBy?.name}</p>
                      <p className="text-sm text-slate-500">{formatDateTime(log.createdAt)}</p>
                    </div>
                    <p className="text-sm text-slate-600">
                      {log.action === 'SUBMITTED' && 'Solicitud creada'}
                      {log.action === 'APPROVED' && 'Aprobó la solicitud'}
                      {log.action === 'REJECTED' && 'Rechazó la solicitud'}
                    </p>
                    {log.comments && (
                      <div className="mt-2 p-3 bg-slate-50 rounded-lg">
                        <p className="text-sm text-slate-600">{log.comments}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          {canApprove() && (
            <Card>
              <h3 className="font-semibold text-slate-800 mb-4">Acciones</h3>
              <div className="space-y-3">
                <Button className="w-full" onClick={handleApprove} isLoading={isLoading}>
                  <Check className="w-4 h-4 mr-2" />
                  Aprobar
                </Button>
                <Button variant="danger" className="w-full" onClick={() => setIsRejectModalOpen(true)}>
                  <X className="w-4 h-4 mr-2" />
                  Rechazar
                </Button>
              </div>
            </Card>
          )}

          <Card>
            <h3 className="font-semibold text-slate-800 mb-4">Información del Empleado</h3>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-slate-500">Nombre</p>
                <p className="font-medium text-slate-800">{request.user?.name}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Email</p>
                <p className="font-medium text-slate-800">{request.user?.email}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Rol</p>
                <p className="font-medium text-slate-800">{request.user?.role?.name}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Días Disponibles</p>
                <p className="font-medium text-slate-800">{request.user?.availableVacationDays}</p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <Modal
        isOpen={isRejectModalOpen}
        onClose={() => setIsRejectModalOpen(false)}
        title="Rechazar Solicitud"
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setIsRejectModalOpen(false)}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={handleSubmit(onSubmitReject)} isLoading={isLoading}>
              Rechazar
            </Button>
          </div>
        }
      >
        <Textarea
          id="comments"
          label="Motivo del rechazo"
          placeholder="Ingresa el motivo por el cual rechazas esta solicitud..."
          error={errors.comments?.message}
          {...register('comments')}
        />
      </Modal>
    </div>
  );
}