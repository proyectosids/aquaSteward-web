import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ButtonFormat } from '../../../../core/components/button-format';
import { ContainerFormat } from '../../../../core/components/container-format';
import { DialogFormat } from '../../../../core/components/dialog-format';
import { SnackBarFormat } from '../../../../core/components/snack-bar-format';
import { TextFieldFormat } from '../../../../core/components/text-field-format';
import { AppIcon } from '../../../../core/theme/app_icon';
import { AppValidators } from '../../../../core/utils/app_validators';
import { useNotifications } from '../../../notification/presentation/hooks/useNotifications';
import { useAuth } from '../hooks/useAuth';
import styles from './profile-page.module.css';

// Página de perfil de usuario con configuración de cuenta, preferencias y acceso a soporte
export function ProfilePage() {
  const navigate = useNavigate();
  const { user, isLoading, error, success, updateUser, logout } = useAuth();
  const { error: notifError, toggleNotifications } = useNotifications();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: user?.name || '', lastName: user?.last_name || '' });
  const [prefs, setPrefs] = useState({
    theme: (localStorage.getItem('pref_theme') as 'system' | 'light' | 'dark') || 'system',
    notifications: localStorage.getItem('pref_notifications') !== 'false' && typeof Notification !== 'undefined' && Notification.permission === 'granted',
    location: localStorage.getItem('pref_location') !== 'false',
  });
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [feedback, setFeedback] = useState('');

  useEffect(() => { if (user) setForm({ name: user.name || '', lastName: user.last_name || '' }); }, [user]);

  const initials = `${form.name[0] || ''}${form.lastName[0] || ''}`.toUpperCase() || 'U';
  const hasChanges = form.name.trim() !== (user?.name || '') || form.lastName.trim() !== (user?.last_name || '');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = user?.id || (user as { _id?: string })?._id;
    if (!id || !form.name.trim()) return;
    if (await updateUser({ id, name: form.name.trim(), last_name: form.lastName.trim() })) { setFeedback('Perfil actualizado correctamente.'); setEditing(false); }
  };

  const handleToggleNotif = async (checked: boolean) => {
    if (await toggleNotifications(checked)) {
      setPrefs((p) => ({ ...p, notifications: checked }));
      setFeedback(checked ? 'Notificaciones activadas.' : 'Notificaciones desactivadas.');
    }
  };

  const handleToggleLocation = (checked: boolean) => {
    if (!checked) {
      localStorage.setItem('pref_location', 'false');
      setPrefs((p) => ({ ...p, location: false }));
      return setFeedback('Acceso a ubicación desactivado.');
    }
    if (!navigator.geolocation) return setFeedback('Geolocalización no disponible en este navegador.');
    navigator.geolocation.getCurrentPosition(
      () => { localStorage.setItem('pref_location', 'true'); setPrefs((p) => ({ ...p, location: true })); setFeedback('Acceso a ubicación activado.'); },
      () => { localStorage.setItem('pref_location', 'false'); setPrefs((p) => ({ ...p, location: false })); setFeedback('Permiso de ubicación bloqueado en el navegador.'); },
    );
  };

  const handleConfirmLogout = async () => {
    await toggleNotifications(false);
    logout();
    navigate('/');
    setConfirmLogout(false);
  };

  const accountItems = [
    { label: 'Cambiar contraseña', icon: <AppIcon.lockKey />, onClick: () => navigate('/forgot-password', { state: { email: user?.email } }) },
    { label: 'Cerrar sesión', icon: <AppIcon.logout />, onClick: () => setConfirmLogout(true) },
    { label: 'Eliminar cuenta', icon: <AppIcon.deleteAccount />, onClick: () => navigate('/delete-account') },
  ];

  const handleSelectTheme = (mode: 'system' | 'light' | 'dark', e: React.MouseEvent<HTMLButtonElement>) => {
    const resolved = mode === 'system' ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : mode;
    const apply = () => {
      localStorage.setItem('pref_theme', mode);
      document.documentElement.dataset.theme = resolved;
      setPrefs((p) => ({ ...p, theme: mode }));
    };
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
    if (!doc.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return apply();
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const maxR = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    doc.startViewTransition(apply).ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${maxR}px at ${x}px ${y}px)`] },
        { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' },
      );
    });
  };

  const themeOptions: { id: 'system' | 'light' | 'dark'; label: string }[] = [
    { id: 'system', label: 'Sistema' },
    { id: 'light', label: 'Claro' },
    { id: 'dark', label: 'Oscuro' },
  ];

  const preferenceItems = [
    { label: 'Notificaciones', icon: <AppIcon.notification />, checked: prefs.notifications, onChange: handleToggleNotif },
    { label: 'Ubicación', icon: <AppIcon.location />, checked: prefs.location, onChange: handleToggleLocation },
  ];

  return (
    <section>
      <header className="page-header"><h2>Perfil</h2><p>Tu cuenta, seguridad y preferencias</p></header>
      <SnackBarFormat message={error || notifError || feedback || success} type={error || notifError ? 'error' : 'success'} />

      <div className="col-gap">
        <ContainerFormat variant="primary">
          <div className={styles.profileCard}>
            <div className={styles.profileIdentity}>
              <div className={styles.avatar}>{initials}</div>
              <div><h3>{user?.name} {user?.last_name}</h3><p className={styles.emailText}>{user?.email}</p></div>
            </div>
            <ButtonFormat variant="secondary" onClick={() => setEditing((v) => !v)}>{editing ? 'Cancelar' : 'Editar nombre'}</ButtonFormat>
          </div>

          {editing && (
            <form onSubmit={handleSave} className={`col-gap ${styles.editForm}`}>
              <div className={styles.gridTwo}>
                <TextFieldFormat label="Nombre" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} validator={AppValidators.validateRequired} required />
                <TextFieldFormat label="Apellido" value={form.lastName} onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))} />
              </div>
              <div className="row-end"><ButtonFormat type="submit" variant="primary" isLoading={isLoading} disabled={!hasChanges || isLoading}>Guardar cambios</ButtonFormat></div>
            </form>
          )}
        </ContainerFormat>

        <div className={styles.layout}>
          <ContainerFormat variant="primary">
            <h3 className="mb-20">Configuración de Cuenta</h3>
            {accountItems.map((item) => (
              <button key={item.label} type="button" className={styles.menuItem} onClick={item.onClick}>
                <span className={styles.menuLeft}>{item.icon} {item.label}</span>
                <AppIcon.arrowRight />
              </button>
            ))}
          </ContainerFormat>

          <ContainerFormat variant="primary">
            <h3 className="mb-20">Preferencias</h3>
            <div className={styles.menuItem}>
              <span className={styles.menuLeft}><AppIcon.visibility /> Tema</span>
              <div className={styles.themeSegment} role="group" aria-label="Seleccionar tema">
                {themeOptions.map((opt) => (
                  <button key={opt.id} type="button" onClick={(e) => handleSelectTheme(opt.id, e)} className={`${styles.themeBtn} ${prefs.theme === opt.id ? styles.themeBtnActive : ''}`}>
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            {preferenceItems.map((pref) => (
              <label key={pref.label} className={styles.menuItem}>
                <span className={styles.menuLeft}>{pref.icon} {pref.label}</span>
                <input type="checkbox" className={styles.switch} checked={pref.checked} onChange={(e) => pref.onChange(e.target.checked)} />
              </label>
            ))}
          </ContainerFormat>
        </div>

        <ContainerFormat variant="primary">
          <div className={styles.profileCard}>
            <div className={styles.profileIdentity}>
              <div className={styles.avatar}><AppIcon.email color="var(--color-white)" /></div>
              <div>
                <h3>¿Necesitas ayuda con tus depósitos o tu kit?</h3>
                <p>Consulta las preguntas frecuentes, revisa el manual de usuario o escríbenos directamente para apoyarte.</p>
              </div>
            </div>
            <ButtonFormat variant="primary" onClick={() => navigate('/support')}>Hablemos</ButtonFormat>
          </div>
        </ContainerFormat>
      </div>

      <DialogFormat
        open={confirmLogout}
        title="Cerrar sesión"
        message="¿Deseas cerrar tu sesión actual en este dispositivo?"
        confirmLabel="Cerrar sesión"
        isLoading={isLoading}
        icon={<AppIcon.logout />}
        onConfirm={handleConfirmLogout}
        onCancel={() => setConfirmLogout(false)}
      />
    </section>
  );
}

export default ProfilePage;
