import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
export enum enumroles {
    CUSTOMER = 'customer',
    STAFF = 'staff',
    MANAGER = 'manager',
    ADMIN = 'admin',
}
