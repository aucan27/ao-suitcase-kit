import type { ReactNode } from 'react';
import type { AuthorizationRule, AuthorizationUser } from './authorization';
import { canAccess } from './authorization';

export interface AuthorizationGuardProps extends AuthorizationRule {
  user: AuthorizationUser | null;
  children: ReactNode;
  fallback?: ReactNode;
}

export const AuthorizationGuard = ({
  user,
  permission,
  resourceOwnerId,
  children,
  fallback = null,
}: AuthorizationGuardProps) => (canAccess(user, { permission, resourceOwnerId }) ? children : fallback);
