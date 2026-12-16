import { useState } from 'react';
import { ButtonFormat } from '../../../../core/components/button-format';
import { DialogFormat } from '../../../../core/components/dialog-format';
import { SnackBarFormat } from '../../../../core/components/snack-bar-format';
import { TextFieldFormat } from '../../../../core/components/text-field-format';
import { AppIcon } from '../../../../core/theme/app_icon';
import { useAuth } from '../../../auth/presentation/hooks/useAuth';
import { useTeam } from '../hooks/useTeam';
import type { Deposit } from '../../../deposit/domain/entities/deposit.entity';

type AssignableRole = 'admin' | 'analyst';

const ROLE_LABELS: Record<string, string> = { owner: 'Propietario', admin: 'Administrador', analyst: 'Analista' };

// Select de roles asignables reutilizado en invitación y edición
const RoleSelect = ({ value, onChange }: { value: AssignableRole; onChange: (role: AssignableRole) => void }) => (
  <select value={value} onChange={(e) => onChange(e.target.value as AssignableRole)} className="app-select">
    <option value="admin">{ROLE_LABELS.admin}</option>
    <option value="analyst">{ROLE_LABELS.analyst}</option>
  </select>
);

// Gestión de miembros y roles del depósito
export function MembersDeposit({ deposit }: { deposit: Deposit }) {
  const { user } = useAuth();
  const { members, isLoading, error, inviteMember, updateMemberRole, removeMember } = useTeam(deposit.id || deposit._id || '');
  const [showInvite, setShowInvite] = useState(false);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<AssignableRole>('analyst');
  const [targetRemoveId, setTargetRemoveId] = useState<string | null>(null);
  const canManage = deposit.role !== 'analyst';
  const myId = user?.id || (user as { _id?: string })?._id;

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await inviteMember(email.trim(), role)) { setShowInvite(false); setEmail(''); }
  };

  return (
    <div>
      <div className="table-header-actions">
        <div>
          <h3>Miembros con acceso a {deposit.name}</h3>
          <p>Administra los roles y colaboradores vinculados.</p>
        </div>
        {canManage && <ButtonFormat variant="secondary" onClick={() => setShowInvite(!showInvite)}><AppIcon.add /> {showInvite ? 'Cancelar' : 'Invitar miembro'}</ButtonFormat>}
      </div>

      {error && <SnackBarFormat message={error} type="error" />}

      {showInvite && (
        <form onSubmit={handleInvite} className="col-gap mb-24">
          <h4>Invitar nuevo colaborador</h4>
          <div className="row-gap">
            <TextFieldFormat label="Correo electrónico" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <RoleSelect value={role} onChange={setRole} />
            <ButtonFormat type="submit" variant="primary" isLoading={isLoading}>Enviar invitación</ButtonFormat>
          </div>
        </form>
      )}

      <div className="table-container">
        <table className="app-table">
          <thead><tr><th>Miembro</th><th>Permiso / Rol</th><th>Acción</th></tr></thead>
          <tbody>
            {members.length === 0 ? (
              <tr><td colSpan={3} className="table-empty">{isLoading ? 'Cargando miembros...' : 'No hay miembros en este depósito.'}</td></tr>
            ) : members.map((m) => {
              const isOwner = m.role === 'owner';
              const isSelf = Boolean((myId && m.user_id === myId) || (user?.email && m.email === user.email));
              const isAccepted = m.status === 'accepted';
              const canEditRow = canManage && !isOwner && !isSelf;
              return (
                <tr key={m.user_id || m.email}>
                  <td><div className="font-semibold">{m.name ? `${m.name} ${m.last_name}` : m.email}{isSelf ? ' (Tú)' : ''}</div><p>{m.email}</p></td>
                  <td>
                    {!isAccepted ? <span className="status-badge status-offline"><span className="status-dot" /> Pendiente</span>
                      : canEditRow ? <RoleSelect value={m.role as AssignableRole} onChange={(r) => updateMemberRole(m.user_id, r)} />
                        : <span className="font-semibold">{ROLE_LABELS[m.role] || m.role}</span>}
                  </td>
                  <td>{canEditRow ? <ButtonFormat variant="icon" onClick={() => setTargetRemoveId(m.user_id)} title={isAccepted ? 'Remover' : 'Cancelar invitación'}><AppIcon.delete /></ButtonFormat> : '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <DialogFormat
        open={targetRemoveId !== null}
        danger
        title="Remover miembro"
        message="¿Seguro que deseas remover a este colaborador del depósito?"
        confirmLabel="Remover"
        icon={<AppIcon.delete />}
        isLoading={isLoading}
        onConfirm={async () => { if (targetRemoveId) await removeMember(targetRemoveId); setTargetRemoveId(null); }}
        onCancel={() => setTargetRemoveId(null)}
      />
    </div>
  );
}

export default MembersDeposit;
