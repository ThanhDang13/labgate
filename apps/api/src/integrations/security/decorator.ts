import { applyDecorators, UseGuards } from "@nestjs/common";
import { ApiBearerAuth } from "@nestjs/swagger";
import { contractRoute } from "@yasa/nest-http";
import { JwtGuard } from "@yasa/nest-jwt";

export const ContractRoute = contractRoute((auth) => {
  switch (auth) {
    case "jwt":
      return Protected();
    default:
      return Public();
  }
});

export const Protected = () => applyDecorators(UseGuards(JwtGuard), ApiBearerAuth("jwt"));
export const Public = () => applyDecorators();
