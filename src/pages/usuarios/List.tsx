import { useEffect, useState } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Plus, Pencil, Trash2, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import DataTable from '../../components/ui/DataTable';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Card from '../../components/ui/Card';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import { usersService } from '../../services/users.service';
import { rolesService } from '../../services/roles.service';
import { User, Role } from '../../types';

const userSchema = z.object({
  name: z.string().min(1, 'Nombre requerido'),
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres').optional().or(z.literal('')),
  roleId: z.string().optional(),
  bossId: z.string().optional(),
  availableVacationDays: z.number().min(0).optional(),
});

type UserFormData = z.infer<typeof userSchema>;

export default function UsersList() {
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);

  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm<UserFormData>({
    resolver: zodResolver(userSchema),
  });

  useEffect(() => {
    loadUsers();
    loadRoles();
  }, []);

  const loadUsers = async () => {
    try {
      const data = await usersService.getAll();
      setUsers(data);
    } catch {
      toast.error('Error al cargar usuarios');
    } finally {
      setIsLoading(false);
    }
  };

  const loadRoles = async () => {
    try {
      const data = await rolesService.getAll();
      setRoles(data);
    } catch {
      // silently fail
    }
  };

  const openCreateModal = () => {
    reset({
      name: '',
      email: '',
      password: '',
      roleId: '',
      bossId: '',
      availableVacationDays: 14,
    });
    setEditingUser(null);
    setIsCreateModalOpen(true);
  };

  const openEditModal = (user: User) => {
    reset({
      name: user.name,
      email: user.email,
      password: '',
      roleId: user.roleId,
      bossId: user.bossId || '',
      availableVacationDays: user.availableVacationDays,
    });
    setEditingUser(user);
    setIsCreateModalOpen(true);
  };

  const onSubmit = async (data: UserFormData) => {
    try {
      if (editingUser) {
        const updateData: any = { ...data };
        if (!updateData.password) delete updateData.password;
        await usersService.update(editingUser.id, updateData);
        toast.success('Usuario actualizado');
      } else {
        await usersService.create({
          name: data.name,
          email: data.email,
          password: data.password || '',
          roleId: data.roleId || undefined,
          bossId: data.bossId || undefined,
          availableVacationDays: data.availableVacationDays,
        });
        toast.success('Usuario creado');
      }
      setIsCreateModalOpen(false);
      reset();
      loadUsers();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Error al guardar usuario');
    }
  };

  const handleDelete = async () => {
    if (!deletingUser) return;
    try {
      await usersService.remove(deletingUser.id);
      toast.success('Usuario eliminado');
      setDeletingUser(null);
      loadUsers();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Error al eliminar');
    }
  };

  const columns: ColumnDef<User, any>[] = [
    {
      accessorKey: 'name',
      header: 'Nombre',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
            <span className="text-sm font-medium text-primary-700">
              {row.original.name?.charAt(0).toUpperCase()}
            </span>
          </div>
          <span className="font-medium text-slate-800">{row.original.name}</span>
        </div>
      ),
    },
    {
      accessorKey: 'email',
      header: 'Email',
      cell: ({ row }) => (
        <div className="flex items-center gap-2 text-slate-600 text-sm">
          <Mail className="w-4 h-4" />
          {row.original.email}
        </div>
      ),
    },
    {
      accessorKey: 'role.name',
      header: 'Rol',
      cell: ({ row }) => (
        <Badge variant="info">{row.original.role?.name || 'Sin rol'}</Badge>
      ),
    },
    {
      accessorKey: 'availableVacationDays',
      header: 'Días Vac.',
      cell: ({ row }) => (
        <span className="font-medium">{row.original.availableVacationDays}</span>
      ),
    },
    {
      id: 'actions',
      header: 'Acciones',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => openEditModal(row.original)}>
            <Pencil className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setDeletingUser(row.original)}>
            <Trash2 className="w-4 h-4 text-red-500" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Usuarios</h1>
          <p className="text-slate-500 mt-1">Gestión de usuarios del sistema</p>
        </div>
        <Button onClick={openCreateModal}>
          <Plus className="w-4 h-4 mr-2" />
          Nuevo Usuario
        </Button>
      </div>

      <Card>
        <DataTable columns={columns} data={users} isLoading={isLoading} />
      </Card>

      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title={editingUser ? 'Editar Usuario' : 'Nuevo Usuario'}
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setIsCreateModalOpen(false)}>
              Cancelar
            </Button>
          </div>
        }
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            id="name"
            label="Nombre"
            placeholder="Nombre completo"
            error={errors.name?.message}
            {...register('name')}
          />
          <Input
            id="email"
            type="email"
            label="Email"
            placeholder="correo@company.com"
            error={errors.email?.message}
            {...register('email')}
          />
          <Input
            id="password"
            type="password"
            label={editingUser ? 'Contraseña (dejar vacío para no cambiar)' : 'Contraseña'}
            placeholder="••••••••"
            error={errors.password?.message}
            {...register('password')}
          />

          <Select
            id="roleId"
            label="Rol"
            error={errors.roleId?.message}
            options={[
              { value: '', label: 'Seleccionar rol...' },
              ...roles.map((r) => ({ value: r.id, label: r.name })),
            ]}
            {...register('roleId')}
          />

          <Select
            id="bossId"
            label="Inmediato Superior"
            error={errors.bossId?.message}
            options={[
              { value: '', label: 'Sin superior (tope jerarquía)' },
              ...users
                .filter((u) => u.id !== editingUser?.id)
                .map((u) => ({ value: u.id, label: `${u.name} (${u.role?.name})` })),
            ]}
            {...register('bossId')}
          />

          <Input
            id="availableVacationDays"
            type="number"
            label="Días de Vacaciones"
            error={errors.availableVacationDays?.message}
            {...register('availableVacationDays', { valueAsNumber: true })}
          />

          <div className="flex justify-end">
            <Button type="submit">
              {editingUser ? 'Guardar Cambios' : 'Crear Usuario'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={!!deletingUser}
        onClose={() => setDeletingUser(null)}
        title="Confirmar Eliminación"
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setDeletingUser(null)}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              <Trash2 className="w-4 h-4 mr-2" />
              Eliminar
            </Button>
          </div>
        }
      >
        <p className="text-slate-600">
          ¿Estás seguro de eliminar al usuario <strong>{deletingUser?.name}</strong>?
          Esta acción no se puede deshacer.
        </p>
      </Modal>
    </div>
  );
}