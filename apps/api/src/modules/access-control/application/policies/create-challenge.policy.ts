import { policy } from "@yasa/nest-policy";
import { hasRole } from "@labgate/contracts-policy";
import { CallerSubject } from "@labgate/api/integrations/policy/caller-subject.resolver";
import { ROLES } from "@labgate/shared";

export const CreateChallengePolicy = policy("device.create_challenge")
  .subject(CallerSubject)
  .rule(hasRole(ROLES.STUDENT))
  .build();
