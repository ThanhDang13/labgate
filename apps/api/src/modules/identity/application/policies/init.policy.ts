import { policy, rule } from "@yasa/nest-policy";
import { InternalSubject } from "./internal-subject.resolver";
import { InitResource } from "./init-resource.resolver";

export const InitPolicy = policy("init.access")
  .subject(InternalSubject)
  .resource(InitResource)
  .rule(
    rule("init.first_user_only")
      .resource<{ isFirstUser: boolean }>()
      .check(({ resource }) => resource.isFirstUser)
  )
  .build();
