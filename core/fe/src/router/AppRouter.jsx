import { createBrowserRouter, RouterProvider } from 'react-router';
import { ROUTES } from '@/constants';
import { AuthLayout } from '@/layouts/AuthLayout';
import { MainLayout } from '@/layouts/MainLayout';
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from '@/pages/auth/ResetPasswordPage';
import { VerifyEmailPage } from '@/pages/auth/VerifyEmailPage';
import { ForbiddenPage } from '@/pages/errors/ForbiddenPage';
import { NotFoundPage } from '@/pages/errors/NotFoundPage';
import { WelcomePage } from '@/pages/welcome/WelcomePage';
import { PermissionRoute } from './PermissionRoute';
import { ProtectedRoute } from './ProtectedRoute';
import { routeRegistry } from './routeRegistry';

const protectedChildren = routeRegistry.map(({ path, element, permission, excludePermission }) => ({
  path,
  element: (
    <PermissionRoute permission={permission} excludePermission={excludePermission}>
      {element}
    </PermissionRoute>
  ),
}));

const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    children: [
      { path: ROUTES.LOGIN, element: <LoginPage /> },
      { path: ROUTES.REGISTER, element: <RegisterPage /> },
      { path: ROUTES.FORGOT_PASSWORD, element: <ForgotPasswordPage /> },
      { path: ROUTES.RESET_PASSWORD, element: <ResetPasswordPage /> },
      { path: ROUTES.VERIFY_EMAIL, element: <VerifyEmailPage /> },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <MainLayout />,
        children: [...protectedChildren, { path: ROUTES.FORBIDDEN, element: <ForbiddenPage /> }],
      },
    ],
  },
  // Trang giới thiệu công khai: nằm ngoài AuthLayout/ProtectedRoute nên ai cũng xem được.
  { path: ROUTES.WELCOME, element: <WelcomePage /> },
  { path: ROUTES.WELCOME_LEGACY, element: <WelcomePage /> },
  { path: '*', element: <NotFoundPage /> },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
