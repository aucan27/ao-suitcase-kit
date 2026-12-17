import type { UserRole } from '../types/auth';

export type AuthorizationPermission = 'create' | 'read' | 'update' | 'delete' | 'manage';

export interface AuthorizationUser {
  id: number;
  role: UserRole;
}

export interface AuthorizationRule {
  permission: AuthorizationPermission;
  resourceOwnerId?: number;
}

const fullAccessRoles: UserRole[] = ['SUPER_USER'];
const createUpdateRoles: UserRole[] = ['ADMIN', 'ACCOUNT_EXECUTIVE'];
const ownRecordRoles: UserRole[] = ['REGULAR_USER', 'SALES_REP'];

export const canAccess = (
  user: AuthorizationUser | null,
  { permission, resourceOwnerId }: AuthorizationRule,
): boolean => {
  if (!user) return permission === 'read';
  if (fullAccessRoles.includes(user.role)) return true;
  if (permission === 'read') return true;
  if (createUpdateRoles.includes(user.role)) {
    return permission === 'create' || permission === 'update';
  }
  if (ownRecordRoles.includes(user.role)) {
    if (permission === 'create') return true;
    return resourceOwnerId !== undefined && resourceOwnerId === user.id;
  }
  return false;
};
