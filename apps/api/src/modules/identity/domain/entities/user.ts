import { Email, Password, UserId } from "@labgate/api/modules/identity/domain/value-objects";
import { BaseEntity, Accessor } from "@yasa/ddd";

import { type Role } from "@labgate/shared";

export class User extends BaseEntity {
  @Accessor({ readonly: true })
  public readonly id!: UserId;

  @Accessor({ readonly: true })
  public readonly email!: Email;

  @Accessor({ readonly: true, allowUndefined: true })
  public readonly studentId?: string;

  @Accessor({ touchOnSet: true })
  public fullname!: string;

  @Accessor({ touchOnSet: true })
  public password!: Password;

  @Accessor({ touchOnSet: true })
  public role!: Role;

  @Accessor({ touchOnSet: true })
  public isActive!: boolean;

  @Accessor({ touchOnSet: true })
  public canRegisterDevice!: boolean;

  private constructor(
    props: {
      id: UserId;
      email: Email;
      studentId?: string;
      fullname: string;
      password: Password;
      role: Role;
      isActive: boolean;
      canRegisterDevice: boolean;
    },
    isNew = true
  ) {
    super(isNew);
    this.id = props.id;
    this.email = props.email;
    this.studentId = props.studentId;
    this.fullname = props.fullname;
    this.password = props.password;
    this.role = props.role;
    this.isActive = props.isActive;
  }

  static create(props: { email: Email; studentId?: string; fullname: string; password: Password; role: Role }): User {
    return new User({
      id: UserId.create(),
      email: props.email,
      studentId: props.studentId,
      fullname: props.fullname,
      password: props.password,
      role: props.role,
      isActive: true,
      canRegisterDevice: true
    }).finishInitialization();
  }

  static rehydrate(props: {
    id: string;
    email: string;
    studentId?: string;
    fullname: string;
    passwordHash: string;
    role: Role;
    isActive: boolean;
    canRegisterDevice: boolean;
    createdAt: string;
    updatedAt: string;
  }): User {
    const user = new User(
      {
        id: UserId.rehydrate(props.id),
        email: Email.rehydrate(props.email),
        studentId: props.studentId ?? undefined,
        fullname: props.fullname,
        password: Password.fromHash(props.passwordHash),
        role: props.role,
        isActive: props.isActive,
        canRegisterDevice: props.canRegisterDevice
      },
      false
    );
    user.createdAt = new Date(props.createdAt);
    user.updatedAt = new Date(props.updatedAt);
    return user.finishInitialization();
  }

  updateProfile(fullname: string) {
    this.fullname = fullname;
  }

  updateRole(role: Role) {
    this.role = role;
  }

  changePassword(password: Password) {
    this.password = password;
  }

  deactivate() {
    this.isActive = false;
  }

  activate() {
    this.isActive = true;
  }

  blockDeviceRegistration() {
    this.canRegisterDevice = false;
  }

  allowDeviceRegistration() {
    this.canRegisterDevice = true;
  }
}
