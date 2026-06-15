import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Palmtree, Wallet, Clock, CheckCircle, XCircle, ArrowRight } from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import { useAuthStore } from '../../stores/authStore';
import { useRequestStore } from '../../stores/requestStore';
import { vacationService } from '../../services/vacation.service';
import { moneyAdvanceService } from '../../services/money-advance.service';
import { formatDate } from '../../lib/utils';

export default function Dashboard() {
  const { user } = useAuthStore();
  const { pendingVacations, pendingMoneyAdvances, fetchPendingVacations, fetchPendingMoneyAdvances } = useRequestStore();
  const [stats, setStats] = useState({ vacations: { pending: 0, approved: 0, rejected: 0 }, moneyAdvances: { pending: 0, approved: 0, rejected: 0 } });

  const canApprove = user?.role?.name === 'Gerente' || user?.role?.name === 'RRHH' || user?.role?.name === 'Contador' || user?.role?.name === 'Admin' || user?.role?.name === 'Lider';

  useEffect(() => {
    loadStats();
    if (canApprove) {
      fetchPendingVacations();
      fetchPendingMoneyAdvances();
    }
  }, []);

  const loadStats = async () => {
    try {
      let vacations: any[] = [];
      let moneyAdvances: any[] = [];

      if (canApprove) {
        const [allVacations, allAdvances] = await Promise.all([
          vacationService.getAll({ limit: 100 }).catch(() => ({ data: [], meta: { total: 0, page: 1, limit: 10, totalPages: 0 } })),
          moneyAdvanceService.getAll({ limit: 100 }).catch(() => ({ data: [], meta: { total: 0, page: 1, limit: 10, totalPages: 0 } })),
        ]);
        vacations = allVacations.data;
        moneyAdvances = allAdvances.data;
      } else {
        const [myVacations, myAdvances] = await Promise.all([
          vacationService.getMyRequests({ limit: 100 }).catch(() => ({ data: [], meta: { total: 0, page: 1, limit: 10, totalPages: 0 } })),
          moneyAdvanceService.getMyRequests({ limit: 100 }).catch(() => ({ data: [], meta: { total: 0, page: 1, limit: 10, totalPages: 0 } })),
        ]);
        vacations = myVacations.data;
        moneyAdvances = myAdvances.data;
      }

      setStats({
        vacations: {
          pending: vacations.filter((v: any) => v.status === 'PENDING').length,
          approved: vacations.filter((v: any) => v.status === 'APPROVED').length,
          rejected: vacations.filter((v: any) => v.status === 'REJECTED').length,
        },
        moneyAdvances: {
          pending: moneyAdvances.filter((m: any) => m.status === 'PENDING').length,
          approved: moneyAdvances.filter((m: any) => m.status === 'APPROVED').length,
          rejected: moneyAdvances.filter((m: any) => m.status === 'REJECTED').length,
        },
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const pendingRequests = [...pendingVacations, ...pendingMoneyAdvances].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Bienvenido, {user?.name}</h1>
        <p className="text-slate-500 mt-1">Resumen de solicitudes y actividad reciente</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="!p-0 overflow-hidden">
          <div className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
                <Clock className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-800">
                  {stats.vacations.pending + stats.moneyAdvances.pending}
                </p>
                <p className="text-sm text-slate-500">Pendientes</p>
              </div>
            </div>
          </div>
          <div className="px-6 py-3 bg-amber-50 border-t border-amber-100">
            <Link to="/vacaciones" className="text-sm text-amber-700 font-medium hover:text-amber-800 flex items-center gap-1">
              Ver todas <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </Card>

        <Card className="!p-0 overflow-hidden">
          <div className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-800">
                  {stats.vacations.approved + stats.moneyAdvances.approved}
                </p>
                <p className="text-sm text-slate-500">Aprobadas</p>
              </div>
            </div>
          </div>
          <div className="px-6 py-3 bg-green-50 border-t border-green-100">
            <Link to="/vacaciones" className="text-sm text-green-700 font-medium hover:text-green-800 flex items-center gap-1">
              Ver todas <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </Card>

        <Card className="!p-0 overflow-hidden">
          <div className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
                <XCircle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-800">
                  {stats.vacations.rejected + stats.moneyAdvances.rejected}
                </p>
                <p className="text-sm text-slate-500">Rechazadas</p>
              </div>
            </div>
          </div>
          <div className="px-6 py-3 bg-red-50 border-t border-red-100">
            <Link to="/vacaciones" className="text-sm text-red-700 font-medium hover:text-red-800 flex items-center gap-1">
              Ver todas <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </Card>

     
      </div>

      {canApprove && pendingRequests.length > 0 && (
        <Card title="Solicitudes Pendientes por Aprobar" subtitle="Revisa y procesa las solicitudes pendientes">
          <div className="space-y-3">
            {pendingRequests.slice(0, 5).map((request: any) => (
              <div
                key={request.id}
                className="flex items-center justify-between p-4 bg-slate-50 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    request.type === 'VACATION' ? 'bg-blue-100' : 'bg-purple-100'
                  }`}>
                    {request.type === 'VACATION' ? (
                      <Palmtree className="w-5 h-5 text-blue-600" />
                    ) : (
                      <Wallet className="w-5 h-5 text-purple-600" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-slate-800">{request.user?.name}</p>
                    <p className="text-sm text-slate-500">
                      {request.type === 'VACATION' && request.vacationDetail
                        ? `${request.vacationDetail.totalDays} días (${formatDate(request.vacationDetail.startDate)} - ${formatDate(request.vacationDetail.endDate)})`
                        : request.type === 'MONEY_ADVANCE' && request.moneyAdvanceDetail
                        ? `$${request.moneyAdvanceDetail.amount} - ${request.moneyAdvanceDetail.reason}`
                        : ''}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="warning">Pendiente</Badge>
                  <Link
                    to={request.type === 'VACATION' ? `/vacaciones/${request.id}` : `/adelantos/${request.id}`}
                    className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                  >
                    Ver
                  </Link>
                </div>
              </div>
            ))}
          </div>
          {pendingRequests.length > 5 && (
            <div className="mt-4 text-center">
              <Link
                to="/vacaciones"
                className="text-sm text-primary-600 hover:text-primary-700 font-medium"
              >
                Ver todas las solicitudes pendientes
              </Link>
            </div>
          )}
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Vacaciones" subtitle="Solicitudes de vacaciones">
          <div className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b border-slate-100">
              <span className="text-sm text-slate-600">Pendientes</span>
              <Badge variant="warning">{stats.vacations.pending}</Badge>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-slate-100">
              <span className="text-sm text-slate-600">Aprobadas</span>
              <Badge variant="success">{stats.vacations.approved}</Badge>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-sm text-slate-600">Rechazadas</span>
              <Badge variant="danger">{stats.vacations.rejected}</Badge>
            </div>
          </div>
        </Card>

        <Card title="Adelantos" subtitle="Solicitudes de adelantos de dinero">
          <div className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b border-slate-100">
              <span className="text-sm text-slate-600">Pendientes</span>
              <Badge variant="warning">{stats.moneyAdvances.pending}</Badge>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-slate-100">
              <span className="text-sm text-slate-600">Aprobadas</span>
              <Badge variant="success">{stats.moneyAdvances.approved}</Badge>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-sm text-slate-600">Rechazadas</span>
              <Badge variant="danger">{stats.moneyAdvances.rejected}</Badge>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}