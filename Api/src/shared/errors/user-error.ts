export const USER_ERRORS = {
  CURRENT_PASSWORD_INCORRECT: 'Current password is incorrect',
  CURRENT_PASSWORD_REQUIRED:
    'Current password is required to change your own password',
  GUEST_PASSWORD_LOCKED: 'The guest account password cannot be changed',
  USER_NOT_FOUND: 'User not found',
  ROLE_NOT_FOUND: 'Role not found',
  ROLE_IN_USE: 'Role is assigned to users and cannot be removed',
  INVALID_ROLE: 'Invalid role',
  CANNOT_CHANGE_OWN_ROLES: 'You cannot change your own roles',
  INSUFFICIENT_PERMISSION: 'Insufficient permission for this action',
  OWNER_ONLY: 'Only the store owner can perform this action',
} as const;

export type UserErrorCode = keyof typeof USER_ERRORS;

export interface UserErrorBody {
  code: UserErrorCode;
  message: string;
}

export function userError(code: UserErrorCode): UserErrorBody {
  return { code, message: USER_ERRORS[code] };
}
