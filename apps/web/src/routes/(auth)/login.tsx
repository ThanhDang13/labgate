import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { useAppForm } from "@labgate/web/components/form/hooks/use-app-form";
import { AuthLayout, AuthTitle } from "@labgate/web/components/auth-layout";
import { Alert, AlertTitle } from "@yasa/react-ui/components/ui/alert";
import { Button } from "@yasa/react-ui/components/ui/button";
import { AlertCircle } from "lucide-react";
import { authMutations } from "@labgate/web/lib/tanstack/options/auth";

const loginSchema = z.object({
  email: z.string().email("Email không hợp lệ"),
  password: z.string().min(8, "Mật khẩu cần ít nhất 8 ký tự")
});

type LoginFormValues = z.infer<typeof loginSchema>;

export const Route = createFileRoute("/(auth)/login")({
  component: () => (
    <AuthLayout>
      <LoginForm />
    </AuthLayout>
  )
});

function LoginForm() {
  const loginOptions = authMutations.login();
  const loginMutation = useMutation(loginOptions);
  const errorMessage = loginOptions.meta?.errorMessage;

  const form = useAppForm({
    defaultValues: {
      email: "",
      password: ""
    } satisfies LoginFormValues as LoginFormValues,
    validators: {
      onSubmit: loginSchema
    },
    onSubmit: async ({ value }) => {
      await loginMutation.mutateAsync({
        body: {
          email: value.email,
          password: value.password
        }
      });
    }
  });

  return (
    <form.AppForm>
      <form.Form className="lg-form">
        <div className="lg-body">
          <AuthTitle>Đăng nhập</AuthTitle>

          {loginMutation.isError && errorMessage ? (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>{errorMessage}</AlertTitle>
            </Alert>
          ) : null}

          <form.AppField name="email">
            {(field) => (
              <field.Input
                label="Email"
                placeholder="admin@example.com"
                autoComplete="email"
                autoFocus
              />
            )}
          </form.AppField>

          <form.AppField name="password">
            {(field) => (
              <field.Password
                label="Mật khẩu"
                placeholder="••••••••"
                autoComplete="current-password"
              />
            )}
          </form.AppField>

          <Button type="button" variant="link" className="lg-link" asChild>
            <Link to="/forgot-password">Quên mật khẩu?</Link>
          </Button>
        </div>

        <div className="lg-footer">
          <span className="lg-hatch" />
          <form.Submit className="lg-submit" loadingText="Đang đăng nhập...">
            Đăng nhập
          </form.Submit>
        </div>
      </form.Form>
    </form.AppForm>
  );
}
