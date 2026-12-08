import { Injectable } from "@nestjs/common";
import { eq } from "drizzle-orm";
import { DatabaseTransaction } from "@yasa/nest-drizzle";

import * as schemas from "@labgate/runtime-drizzle/schemas";
import { User } from "@labgate/api/modules/identity/domain/entities";
import { UserRepository } from "@labgate/api/modules/identity/application/ports";
import {
  primaryDatabase,
  type PrimaryTransactionHost
} from "@labgate/api/integrations/database/database.config";

@Injectable()
export class DrizzleUserRepository implements UserRepository {
  constructor(
    @DatabaseTransaction(primaryDatabase)
    private readonly txHost: PrimaryTransactionHost
  ) {}

  async exists(): Promise<boolean> {
    const row = await this.txHost.tx.query.users.findFirst({
      columns: { id: true }
    });
    return !!row;
  }

  async existsByEmail(email: string): Promise<boolean> {
    const row = await this.txHost.tx.query.users.findFirst({
      where: eq(schemas.users.email, email),
      columns: { id: true }
    });
    return !!row;
  }

  async findById(id: string): Promise<User | null> {
    const row = await this.txHost.tx.query.users.findFirst({
      where: eq(schemas.users.id, id)
    });

    if (!row) return null;

    return User.rehydrate({
      id: row.id,
      email: row.email,
      studentId: row.studentId ?? undefined,
      fullname: row.fullname,
      passwordHash: row.password,
      role: row.role,
      isActive: row.isActive,
      canRegisterDevice: row.canRegisterDevice,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    const row = await this.txHost.tx.query.users.findFirst({
      where: eq(schemas.users.email, email)
    });

    if (!row) return null;

    return User.rehydrate({
      id: row.id,
      email: row.email,
      studentId: row.studentId ?? undefined,
      fullname: row.fullname,
      passwordHash: row.password,
      role: row.role,
      isActive: row.isActive,
      canRegisterDevice: row.canRegisterDevice,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt
    });
  }

  async save(user: User): Promise<void> {
    const userId = user.id.toString();

    await this.txHost.tx
      .insert(schemas.users)
      .values({
        id: userId,
        email: user.email.toString(),
        studentId: user.studentId ?? null,
        fullname: user.fullname,
        password: user.password.toString(),
        role: user.role,
        isActive: user.isActive,
        canRegisterDevice: user.canRegisterDevice,
        createdAt: user.createdAt.toISOString(),
        updatedAt: user.updatedAt.toISOString()
      })
      .onConflictDoUpdate({
        target: schemas.users.id,
        set: {
          email: user.email.toString(),
          studentId: user.studentId ?? null,
          fullname: user.fullname,
          password: user.password.toString(),
          role: user.role,
          isActive: user.isActive,
          canRegisterDevice: user.canRegisterDevice,
          updatedAt: user.updatedAt.toISOString()
        }
      });
  }

  async delete(id: string): Promise<void> {
    await this.txHost.tx.delete(schemas.users).where(eq(schemas.users.id, id));
  }
}
