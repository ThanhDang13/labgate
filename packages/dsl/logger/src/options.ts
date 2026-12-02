import { getGlobal, setGlobal } from "@yasa/primitives";

const VALIDATE = "logger.validate";

export const setLogValidation = (enabled: boolean): void => setGlobal(VALIDATE, enabled);
export const isLogValidationEnabled = (): boolean => getGlobal<boolean>(VALIDATE) ?? false;
