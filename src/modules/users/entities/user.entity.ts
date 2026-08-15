export interface UserRoles {
  [roleName: string]: number;
}

export interface ProfileImage {
  url?: string;
  [key: string]: unknown;
}

export class User {
  id: number;
  name: string;
  email: string;
  password: string;
  roles: UserRoles | null;
  refreshToken: string | null;
  profileImage: ProfileImage | null;
  createdAt: Date;
}

/** Shape returned to clients — never include password or refreshToken. */
export class SafeUser {
  id: number;
  name: string;
  email: string;
  roles: UserRoles | null;
  profileImage: ProfileImage | null;
  createdAt: Date;
}
