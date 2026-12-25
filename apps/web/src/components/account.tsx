import { useMutation, useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { Button } from "@yasa/react-ui/components/ui/button";
import { useAppForm } from "@labgate/web/components/form/hooks/use-app-form";
import { PageHeader } from "@labgate/web/components/management/shared";
import { authMutations, getMeOptions } from "@labgate/web/lib/tanstack/options/auth";
import { userMutations } from "@labgate/web/lib/tanstack/options/identity";

const changePasswordFormSchema = z
  .object({
    newPassword: z.string().min(8, "Mật khẩu cần ít nhất 8 ký tự"),
    confirmPassword: z.string().min(8, "Mật khẩu cần ít nhất 8 ký tự")
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Mật khẩu nhập lại không khớp"
  });

type ChangePasswordFormValues = z.infer<typeof changePasswordFormSchema>;

export function Account() {
  const me = useQuery(getMeOptions());
  const logout = useMutation(authMutations.logout());
  const changePassword = useMutation(userMutations.changePassword());

  const form = useAppForm({
    defaultValues: {
      newPassword: "",
      confirmPassword: ""
    } satisfies ChangePasswordFormValues as ChangePasswordFormValues,
    validators: {
      onSubmit: changePasswordFormSchema
    },
    onSubmit: async ({ value }) => {
      if (!me.data) return;
      await changePassword.mutateAsync({
        params: { id: me.data.id },
        body: { newPassword: value.newPassword }
      });
      form.reset();
    }
  });

  if (me.isPending) return <p className="text-muted-foreground text-sm">Đang tải tài khoản…</p>;
  if (me.isError) {
    return (
      <Button variant="outline" onClick={() => me.refetch()}>
        Không tải được tài khoản. Thử lại
      </Button>
    );
  }

  return (
    <>
      <PageHeader title="Tài khoản" description="Thông tin đăng nhập và mật khẩu của bạn." />
      <section className="lg-box lg-section max-w-xl space-y-4">
        <div className="space-y-1">
          <h2>{me.data.fullname}</h2>
          <p className="text-muted-foreground text-sm">{me.data.email}</p>
        </div>

        {!me.data.roles.includes("SUPER_ADMIN") ? (
          <Button
            disabled={logout.isPending}
            onClick={() =>
              logout.mutate(undefined, {
                onSettled: () => window.location.replace("/forgot-password")
              })
            }
          >
            Đăng xuất và đặt lại mật khẩu qua OTP
          </Button>
        ) : (
          <form.AppForm>
            <form.Form className="flex max-w-sm flex-col gap-4">
              <form.AppField name="newPassword">
                {(field) => (
                  <field.Password
                    label="Mật khẩu mới"
                    autoComplete="new-password"
                    placeholder="••••••••"
                  />
                )}
              </form.AppField>

              <form.AppField name="confirmPassword">
                {(field) => (
                  <field.Password
                    label="Nhập lại mật khẩu mới"
                    autoComplete="new-password"
                    placeholder="••••••••"
                  />
                )}
              </form.AppField>

              <form.Submit
                isPending={changePassword.isPending}
                loadingText="Đang đổi mật khẩu..."
                className="w-fit"
              >
                Đổi mật khẩu
              </form.Submit>
            </form.Form>
          </form.AppForm>
        )}
      </section>
    </>
  );
}
