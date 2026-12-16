import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ButtonFormat } from '../../../../core/components/button-format';
import { ContainerFormat } from '../../../../core/components/container-format';
import { DialogFormat } from '../../../../core/components/dialog-format';
import { SnackBarFormat } from '../../../../core/components/snack-bar-format';
import { AppIcon } from '../../../../core/theme/app_icon';
import { useNotifications } from '../../../notification/presentation/hooks/useNotifications';
import { useAuth } from '../hooks/useAuth';

const ACCOUNT_LOSSES = [
  'Tu perfil, preferencias y acceso a la plataforma.',
  'Todos tus depósitos registrados y su configuración.',
  'El historial de lecturas, gráficas y reportes generados.',
  'La vinculación con tus kits y miembros de equipo.',
];

// Pantalla de advertencia previa dentro del marco Auth antes de confirmar eliminación de cuenta
export function DeleteAccountPage() {
  const navigate = useNavigate();
  const { user, isLoading, error, deleteUser } = useAuth();
  const { toggleNotifications } = useNotifications();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleConfirmDelete = async () => {
    if (!user?.email) return;
    await toggleNotifications(false);
    if (await deleteUser(user.email)) navigate('/', { replace: true });
    setConfirmOpen(false);
  };

  return (
    <ContainerFormat isAuth>
      <header className="form-header">
        <h2>Eliminar cuenta</h2>
        <p>Al eliminar tu cuenta perderás de forma permanente:</p>
      </header>

      {error && <SnackBarFormat message={error} type="error" />}

      <div className="form-content">
        <div className="col-gap">
          {ACCOUNT_LOSSES.map((item) => (
            <div key={item} className="row-start">
              <AppIcon.cancelCircle />
              <p>{item}</p>
            </div>
          ))}
        </div>

        <ButtonFormat type="button" variant="danger" fullWidth isLoading={isLoading} onClick={() => setConfirmOpen(true)}>
          <AppIcon.deleteAccount /> Eliminar cuenta
        </ButtonFormat>

        <div className="form-footer">
          <ButtonFormat type="button" variant="ghost" onClick={() => navigate('/profile')}>Volver al perfil</ButtonFormat>
        </div>
      </div>

      <DialogFormat
        open={confirmOpen}
        danger
        title="Eliminar cuenta"
        message="¿Seguro que deseas eliminar tu cuenta permanentemente? Esta acción no se puede deshacer."
        confirmLabel="Eliminar cuenta"
        isLoading={isLoading}
        icon={<AppIcon.deleteAccount />}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </ContainerFormat>
  );
}

export default DeleteAccountPage;
