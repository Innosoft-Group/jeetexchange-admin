import { Pagination } from '.';

export interface RolesResponse {
  data: Role[];
  pagination: Pagination;
}
export interface Role {
  id: number;
  name: string;
  description: string;
  level?: number;
  createdAt: string;
  privileges?: Privilege[];
  rolePrivileges?: RolePrivilege[];
}
export interface Privilege {
  privilegeId: number;
  privilegeName: string;
  access: Access;
  permissions?: string;
}
export interface Access {
  read: boolean;
  create: boolean;
  delete: boolean;
  update: boolean;
  download: boolean;
  detailedView: boolean;
}
export interface PermissionResponse {
  pagination: Pagination;
  data: Permission[];
}
export interface Permission {
  id: number;
  permissions: string;
  access: AccessPermissions;
  description: string;
  createdAt: string;
  updatedAt: string;
  role?: Role;
}
export interface AccessPermissions {
  [key: string]: AccessItem;
}
export interface AccessItem {
  status: boolean;
  details: string;
}
export interface RolesListingResponse {
  id: number;
  name: string;
}
export interface UsersResponse {
  total: number;
  skip: number;
  take: number;
  data: User[];
  pagination: Pagination;
}
export interface User {
  id: number;
  firstname: string;
  lastname: string | null;
  username: string | null;
  email: string | null;
  dialCode: string | null;
  mobile: string | null;
  profileImage: string | null;
  isVerified: boolean;
  country: string | null;
  status: string;
  statusChangedBy: string | null;
  partnership: number;
  parentPartnership: number;
  commision: number;
  isSelfRegistered: boolean;
  isPartnershipEnabled: boolean;
  passwordChanged: boolean;
  // transactionCodeViewed: boolean;
  roleId: number;
  UserCategory: string | null;
  referralCode: string;
  loginUniqueKey: string | null;
  ChangeStatuasAt: string | null;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
  userBonus: any[];
  userWalletStatId: string | null;
  role: Role;
  rolePrivileges: Privilege[];
}
export interface RolePrivilegesResponse {
  rolePrivileges: RolePrivilege[];
  currentPage: number;
  totalPages: number;
  totalItems: number;
}
export interface RolePrivilege {
  roleId: number;
  privilegeId: number;
  updatedAccess: UpdatedAccess;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
  role?: Role;
  privilege: Privilege;
}
export interface UpdatedAccess {
  read?: boolean;
  create?: boolean;
  update?: boolean;
  download?: boolean;
  detailedView?: boolean;
}
export interface userPermissionResponse {
  pagination: Pagination;
  data: Permission[];
}
