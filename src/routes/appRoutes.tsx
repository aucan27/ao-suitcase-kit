import type { ReactNode } from 'react';
import { ClipboardList, LayoutDashboard, LogIn, UserCog } from 'lucide-react';
import type { AuthorizationPermission } from '../auth/authorization';
import { Index } from '../pages/Index/Index';

import { Requests } from '../pages/Request/Requests';
import { RequestDetail } from '../pages/Request/RequestDetail';
import { Login } from '../pages/Login/Login';
import { Profile } from '../pages/Profile/Profile';
import { paths } from './paths';

export interface AppRoute {
  path: string;
  element: ReactNode;
  // Si se define, la ruta aparece en el menú lateral
  menu?: { label: string; icon: ReactNode };
  permission?: AuthorizationPermission;
}

// Registro único de módulos: agregar un módulo = crear su page sobre
// BasePageTemplate y registrar aquí su(s) ruta(s).
export const appRoutes: AppRoute[] = [
  { path: paths.home, element: <Index />, menu: { label: 'Overview', icon: <LayoutDashboard size={14} /> } },
  { path: paths.requests, element: <Requests />, menu: { label: 'Requests', icon: <ClipboardList size={14} /> } },
  { path: paths.requestDetail(), element: <RequestDetail /> },
  {
    path: paths.profile,
    element: <Profile />,
    menu: { label: 'Profile', icon: <UserCog size={14} /> },
    permission: 'manage',
  },
  { path: paths.login, element: <Login />, menu: { label: 'Login', icon: <LogIn size={14} /> } },
];
