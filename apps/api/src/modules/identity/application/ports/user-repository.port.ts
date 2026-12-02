import { User } from "@labgate/api/modules/identity/domain/entities/user";

export const USER_REPOSITORY = Symbol("USER_REPOSITORY");

export interface UserRepository {
  exists(): Promise<boolean>;
  existsByEmail(email: string): Promise<boolean>;
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  save(user: User): Promise<void>;
  delete(id: string): Promise<void>;
}
