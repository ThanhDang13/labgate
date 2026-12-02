import { identitySource } from "@yasa/nest-policy";

export const httpIdentitySource = identitySource("http").read((request) => {
  const user = request.user;

  if (!user || !user.id) {
    return undefined;
  }

  return {
    id: user.id,
    roles: user.roles ?? []
  };
});

export const internalIdentitySource = identitySource("internal").read(() => {
  return { type: "system" };
});
