import { Global, Module } from "@nestjs/common";
import { PolicyModule } from "@yasa/nest-policy";
import { httpIdentitySource, internalIdentitySource } from "./identity-sources";
import { CallerSubjectResolver } from "./caller-subject.resolver";
import { UserResourceResolver } from "./user-resource.resolver";

@Global()
@Module({
  imports: [
    PolicyModule.forRoot({
      identity: { http: httpIdentitySource, internal: internalIdentitySource }
    })
  ],
  providers: [CallerSubjectResolver, UserResourceResolver],
  exports: [PolicyModule, CallerSubjectResolver, UserResourceResolver]
})
export class PolicyIntegration {}
