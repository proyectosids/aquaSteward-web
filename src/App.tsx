import { lazy, Suspense } from 'react';
import { HashRouter, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { SiteHeader } from './core/components/site-header';
import { useAuth } from './features/auth/presentation/hooks/useAuth';
import { LandingPage } from './features/auth/presentation/pages/landing-page';
import './App.css';

// Carga diferida por ruta y layout privado para mantener la landing ligera
const SideBarFormat = lazy(() => import('./core/components/side-bar-format').then((m) => ({ default: m.SideBarFormat })));
const ConfirmationPage = lazy(() => import('./features/auth/presentation/pages/confirmation-page').then((m) => ({ default: m.ConfirmationPage })));
const DeleteAccountPage = lazy(() => import('./features/auth/presentation/pages/delete-account-page').then((m) => ({ default: m.DeleteAccountPage })));
const ForgotPasswordPage = lazy(() => import('./features/auth/presentation/pages/forgot-password-page').then((m) => ({ default: m.ForgotPasswordPage })));
const ProfilePage = lazy(() => import('./features/auth/presentation/pages/profile-page').then((m) => ({ default: m.ProfilePage })));
const ResetPasswordPage = lazy(() => import('./features/auth/presentation/pages/reset-password-page').then((m) => ({ default: m.ResetPasswordPage })));
const SignInPage = lazy(() => import('./features/auth/presentation/pages/signin-page').then((m) => ({ default: m.SignInPage })));
const SignUpPage = lazy(() => import('./features/auth/presentation/pages/signup-page').then((m) => ({ default: m.SignUpPage })));
const DashboardPage = lazy(() => import('./features/deposit/presentation/pages/dashboard-page').then((m) => ({ default: m.DashboardPage })));
const DepositPage = lazy(() => import('./features/deposit/presentation/pages/deposit-page').then((m) => ({ default: m.DepositPage })));
const AddDepositPage = lazy(() => import('./features/deposit/presentation/pages/add_deposit-page').then((m) => ({ default: m.AddDepositPage })));
const DetailsDepositPage = lazy(() => import('./features/deposit/presentation/pages/details_deposit-page'));
const PrivacyPage = lazy(() => import('./features/support/presentation/pages/privacy-page').then((m) => ({ default: m.PrivacyPage })));
const MobileAppPage = lazy(() => import('./features/support/presentation/pages/mobile-app-page').then((m) => ({ default: m.MobileAppPage })));
const MembershipPage = lazy(() => import('./features/support/presentation/pages/membership-page').then((m) => ({ default: m.MembershipPage })));
const SupportPage = lazy(() => import('./features/support/presentation/pages/support-page').then((m) => ({ default: m.SupportPage })));

const RouteFallback = () => <div className="route-loader" aria-label="Cargando vista"><span /><span /><span /></div>;

function AnimatedOutlet() {
  const { pathname } = useLocation();
  return (
    <Suspense fallback={<RouteFallback />}>
      <div key={pathname} className="page-enter">
        <Outlet />
      </div>
    </Suspense>
  );
}

// Layout público (Landing y Auth) con cabecera superior
function PublicLayout() {
  return (
    <div className="app-shell">
      <SiteHeader />
      <main className="page-content"><AnimatedOutlet /></main>
    </div>
  );
}

// Evita mostrar login/registro si ya existe sesión activa
function GuestGuard({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  return user ? <Navigate to="/dashboard" replace /> : <>{children}</>;
}

// Layout interno protegido (Dashboard y módulos de la app) con barra lateral
function AppLayout() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/signin" replace />;

  return (
    <div className="app-dashboard-shell">
      <Suspense fallback={null}><SideBarFormat /></Suspense>
      <main className="dashboard-content"><AnimatedOutlet /></main>
    </div>
  );
}

export function App() {
  return (
    <HashRouter>
      <Routes>
        {/* Rutas públicas con cabecera superior */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/signin" element={<GuestGuard><SignInPage /></GuestGuard>} />
          <Route path="/signup" element={<GuestGuard><SignUpPage /></GuestGuard>} />
          <Route path="/confirmation" element={<ConfirmationPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/app" element={<MobileAppPage />} />
          <Route path="/membership" element={<MembershipPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
        </Route>

        {/* Rutas internas con barra lateral y sin cabecera superior */}
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/deposit" element={<DepositPage />} />
          <Route path="/deposit/new" element={<AddDepositPage />} />
          <Route path="/deposit/:id" element={<DetailsDepositPage />} />
          <Route path="/plan" element={<MembershipPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/delete-account" element={<DeleteAccountPage />} />
          <Route path="/support" element={<SupportPage />} />
        </Route>

        {/* Redirección para cualquier ruta no encontrada */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}

export default App;
