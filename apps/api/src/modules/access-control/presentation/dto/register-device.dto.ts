import { createZodDto } from "@yasa/nest-http";
import { registerDeviceContract } from "@labgate/contracts-http/access-control";

export class RegisterDeviceInputDto extends createZodDto(registerDeviceContract.getBody()) {}

export class RegisterDeviceOutputDto extends createZodDto(registerDeviceContract.getResponse()) {}
