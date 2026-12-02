import { z } from "zod";
import { ContractBuilder } from "./src/builder";

// Step 1: Create initial builder
const step1 = ContractBuilder.create("test");
type Step1 = typeof step1;

// Step 2: Add GET method
const step2 = step1.get("/users/:userId");
type Step2 = typeof step2;

// Step 3: Add version
const step3 = step2.version("v1");
type Step3 = typeof step3;

// Step 4: Add status
const step4 = step3.status(200);
type Step4 = typeof step4;

// Step 5: Add params - THIS IS WHERE IT MIGHT BREAK
const paramsSchema = z.object({ userId: z.string() });
const step5 = step4.params(paramsSchema);
type Step5 = typeof step5;

// Step 6: Add response
const responseSchema = z.object({ name: z.string() });
const step6 = step5.response(responseSchema);
type Step6 = typeof step6;

// Step 7: Build
const final = step6.build();
type Final = typeof final;
type FinalDef = Final["definition"];

// Export for inspection
export type { Step1, Step2, Step3, Step4, Step5, Step6, Final, FinalDef };
