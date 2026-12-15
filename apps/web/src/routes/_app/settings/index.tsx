import { createFileRoute } from "@tanstack/react-router";
import { Account } from "@labgate/web/components/account";

export const Route = createFileRoute("/_app/settings/")({ component: Account });
