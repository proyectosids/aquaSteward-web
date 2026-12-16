import { HugeiconsIcon } from '@hugeicons/react';
import { PolyTankIcon, DropletIcon, WavesIcon, FlaskConicalIcon, DashboardSquare02Icon, Notification01Icon, AccountSetting02Icon, UserGroup02Icon, Analytics01Icon, Pdf02Icon, Csv02Icon, ArrowRight01Icon, Menu01Icon, LockPasswordIcon, Mail01Icon, EyeIcon, EyeClosedIcon, Add01Icon, Tick01Icon, TickDouble01Icon, CancelCircleIcon, Logout01Icon, LanguagesIcon, Wifi01Icon, CpuIcon, RulerIcon, Calendar01Icon, Location03Icon, Settings01Icon, UserBlock01Icon, LockKeyIcon, Delete02Icon, TabletSmartphoneIcon, CreditCardIcon } from '@hugeicons/core-free-icons';

export interface IconProps {
  color?: string;
  className?: string;
}

// Iconos centralizados del sistema usando HugeIcons
export const AppIcon = {
  // Parámetros y calidad del agua con sus colores específicos
  waterDrop: ({ color, className }: IconProps = {}) => (
    <HugeiconsIcon icon={DropletIcon} size={26} color={color} className={className} />
  ),
  water: ({ color = "#00B8D4", className }: IconProps = {}) => (
    <HugeiconsIcon icon={WavesIcon} size={26} color={color} className={className} />
  ),
  ph: ({ color = "#A66DD4", className }: IconProps = {}) => (
    <HugeiconsIcon icon={FlaskConicalIcon} size={26} color={color} className={className} />
  ),

  dashboard: ({ color, className }: IconProps = {}) => (
    <HugeiconsIcon icon={DashboardSquare02Icon} size={26} color={color} className={className} />
  ),
  membership: ({ color, className }: IconProps = {}) => (
    <HugeiconsIcon icon={CreditCardIcon} size={26} color={color} className={className} />
  ),

  // Depósitos y hardware
  deposit: ({ color, className }: IconProps = {}) => (
    <HugeiconsIcon icon={PolyTankIcon} size={26} color={color} className={className} />
  ),
  sensors: ({ color, className }: IconProps = {}) => (
    <HugeiconsIcon icon={CpuIcon} size={26} color={color} className={className} />
  ),
  wifi: ({ color, className }: IconProps = {}) => (
    <HugeiconsIcon icon={Wifi01Icon} size={26} color={color} className={className} />
  ),
  ruler: ({ color, className }: IconProps = {}) => (
    <HugeiconsIcon icon={RulerIcon} size={26} color={color} className={className} />
  ),

  // Alertas y notificaciones
  notification: ({ color, className }: IconProps = {}) => (
    <HugeiconsIcon icon={Notification01Icon} size={26} color={color} className={className} />
  ),

  // Equipo y usuarios
  profile: ({ color, className }: IconProps = {}) => (
    <HugeiconsIcon icon={AccountSetting02Icon} size={26} color={color} className={className} />
  ),
  team: ({ color, className }: IconProps = {}) => (
    <HugeiconsIcon icon={UserGroup02Icon} size={26} color={color} className={className} />
  ),
  settings: ({ color, className }: IconProps = {}) => (
    <HugeiconsIcon icon={Settings01Icon} size={26} color={color} className={className} />
  ),
  deleteAccount: ({ color, className }: IconProps = {}) => (
    <HugeiconsIcon icon={UserBlock01Icon} size={26} color={color} className={className} />
  ),
  lockKey: ({ color, className }: IconProps = {}) => (
    <HugeiconsIcon icon={LockKeyIcon} size={26} color={color} className={className} />
  ),


  // Métricas y reportes
  chart: ({ color, className }: IconProps = {}) => (
    <HugeiconsIcon icon={Analytics01Icon} size={26} color={color} className={className} />
  ),
  pdf: ({ color, className }: IconProps = {}) => (
    <HugeiconsIcon icon={Pdf02Icon} size={26} color={color} className={className} />
  ),
  csv: ({ color, className }: IconProps = {}) => (
    <HugeiconsIcon icon={Csv02Icon} size={26} color={color} className={className} />
  ),
  calendar: ({ color, className }: IconProps = {}) => (
    <HugeiconsIcon icon={Calendar01Icon} size={26} color={color} className={className} />
  ),

  // Navegación y utilitarios
  arrowRight: ({ color, className }: IconProps = {}) => (
    <HugeiconsIcon icon={ArrowRight01Icon} size={26} color={color} className={className} />
  ),
  menu: ({ color, className }: IconProps = {}) => (
    <HugeiconsIcon icon={Menu01Icon} size={24} color={color} className={className} />
  ),
  location: ({ color, className }: IconProps = {}) => (
    <HugeiconsIcon icon={Location03Icon} size={26} color={color} className={className} />
  ),
  languages: ({ color, className }: IconProps = {}) => (
    <HugeiconsIcon icon={LanguagesIcon} size={26} color={color} className={className} />
  ),
  logout: ({ color, className }: IconProps = {}) => (
    <HugeiconsIcon icon={Logout01Icon} size={26} color={color} className={className} />
  ),

  // Autenticación
  password: ({ color, className }: IconProps = {}) => (
    <HugeiconsIcon icon={LockPasswordIcon} size={26} color={color} className={className} />
  ),
  email: ({ color, className }: IconProps = {}) => (
    <HugeiconsIcon icon={Mail01Icon} size={26} color={color} className={className} />
  ),
  visibility: ({ color, className }: IconProps = {}) => (
    <HugeiconsIcon icon={EyeIcon} size={26} color={color} className={className} />
  ),
  visibilityOff: ({ color, className }: IconProps = {}) => (
    <HugeiconsIcon icon={EyeClosedIcon} size={26} color={color} className={className} />
  ),
  add: ({ color, className }: IconProps = {}) => (
    <HugeiconsIcon icon={Add01Icon} size={26} color={color} className={className} />
  ),
  done: ({ color, className }: IconProps = {}) => (
    <HugeiconsIcon icon={Tick01Icon} size={26} color={color} className={className} />
  ),
  doneAll: ({ color, className }: IconProps = {}) => (
    <HugeiconsIcon icon={TickDouble01Icon} size={26} color={color} className={className} />
  ),
  cancelCircle: ({ color = "#EF4444", className }: IconProps = {}) => (
    <HugeiconsIcon icon={CancelCircleIcon} size={26} color={color} className={className} />
  ),
  delete: ({ color = "#EF4444", className }: IconProps = {}) => (
    <HugeiconsIcon icon={Delete02Icon} size={22} color={color} className={className} />
  ),

  phone: ({ color, className }: IconProps = {}) => (
    <HugeiconsIcon icon={TabletSmartphoneIcon} size={22} color={color} className={className} />
  )
};
