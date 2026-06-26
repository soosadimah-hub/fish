import { Role } from '@/types';

export function getRoleHomePath(role: Role): string {
  switch (role) {
    case 'ADMIN':
      return '/admin';
    case 'DELIVERY_BOY':
      return '/delivery';
    case 'CUSTOMER':
      return '/shop';
    default:
      return '/';
  }
}
