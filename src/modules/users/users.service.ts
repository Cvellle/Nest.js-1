import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { NEON_CLIENT } from '../../database/database.constants';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { SafeUser } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(@Inject(NEON_CLIENT) private readonly sql: any) {}

  async create(createUserDto: CreateUserDto): Promise<SafeUser> {
    const { name, email, password } = createUserDto;
    const passwordHash = await bcrypt.hash(password, 10);

    const [user] = await this.sql`
      INSERT INTO users (name, email, password, roles)
      VALUES (${name}, ${email}, ${passwordHash}, '{"User": 2001}'::jsonb)
      RETURNING
        id,
        name,
        email,
        roles,
        profile_image as "profileImage",
        created_at as "createdAt"
    `;
    return user;
  }

  async findAll(): Promise<SafeUser[]> {
    return this.sql`
      SELECT
        id,
        name,
        email,
        roles,
        profile_image as "profileImage",
        created_at as "createdAt"
      FROM users
      ORDER BY created_at DESC
    `;
  }

  async findOne(id: number): Promise<SafeUser> {
    const [user] = await this.sql`
      SELECT
        id,
        name,
        email,
        roles,
        profile_image as "profileImage",
        created_at as "createdAt"
      FROM users
      WHERE id = ${id}
    `;
    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }
    return user;
  }

  /** Internal use only (e.g. by an auth module) — includes the password hash. */
  async findByEmailWithPassword(email: string) {
    const [user] = await this.sql`
      SELECT id, name, email, password, roles
      FROM users
      WHERE email = ${email}
    `;
    return user ?? null;
  }

  async update(id: number, updateUserDto: UpdateUserDto): Promise<SafeUser> {
    await this.findOne(id); // ensures 404 if missing
    const { name, email } = updateUserDto;
    const [user] = await this.sql`
      UPDATE users
      SET name = COALESCE(${name}, name),
          email = COALESCE(${email}, email)
      WHERE id = ${id}
      RETURNING
        id,
        name,
        email,
        roles,
        profile_image as "profileImage",
        created_at as "createdAt"
    `;
    return user;
  }

  async remove(id: number): Promise<void> {
    await this.findOne(id); // ensures 404 if missing
    await this.sql`DELETE FROM users WHERE id = ${id}`;
  }
}
