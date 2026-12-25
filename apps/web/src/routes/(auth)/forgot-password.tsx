import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { useAppForm } from "@labgate/web/components/form/hooks/use-app-form";
import { AuthLayout, AuthTitle } from "@labgate/web/components/auth-layout";
import { Alert, AlertTitle } from "@yasa/react-ui/components/ui/alert";
import { Button } from "@yasa/react-ui/components/ui/button";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { useState } from "react";
import { passwordResetMutations } from "@labgate/web/lib/tanstack/options/identity";

const recoveryRequestSchema = z.object({
  usernameOrEmail: z.string().min(1, "Nhập email hoặc tên đăng nhập")
});

type RecoveryRequestFormValues = z.infer<typeof recoveryRequestSchema>;

const recoveryVerifySchema = z.object({
  otp: z.string().regex(/^\d{6}$/, "Mã OTP gồm 6 chữ số"),
  newPassword: z.string().min(8, "Mật khẩu cần ít nhất 8 ký tự")
});

type RecoveryVerifyFormValues = z.infer<typeof recoveryVerifySchema>;

export const Route = createFileRoute("/(auth)/forgot-password")({
  component: () => (
    <AuthLayout>
      <RecoveryForm />
    </AuthLayout>
  )
});

function RecoveryForm() {
  const [identifier, setIdentifier] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);

  if (completed) {
    return (
      <div className="lg-form">
        <div className="lg-body">
          <AuthTitle>Đã đặt lại mật khẩu</AuthTitle>
          <p className="lg-text">Bạn có thể đăng nhập lại bằng mật khẩu mới.</p>
        </div>

        <div className="lg-footer">
          <span className="lg-hatch" />
          <Button className="lg-submit" asChild>
            <Link to="/login">Về trang đăng nhập</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (identifier === null) {
    return <RecoveryRequestForm onSent={setIdentifier} />;
  }

  return (
    <RecoveryVerifyForm
      identifier={identifier}
      onDone={() => setCompleted(true)}
      onBack={() => setIdentifier(null)}
    />
  );
}

function RecoveryRequestForm({ onSent }: { onSent: (identifier: string) => void }) {
  const requestOtpOptions = passwordResetMutations.requestOtp();
  const requestOtp = useMutation(requestOtpOptions);
  const errorMessage = requestOtpOptions.meta?.errorMessage;

  const form = useAppForm({
    defaultValues: {
      usernameOrEmail: ""
    } satisfies RecoveryRequestFormValues as RecoveryRequestFormValues,
    validators: {
      onSubmit: recoveryRequestSchema
    },
    onSubmit: async ({ value }) => {
      await requestOtp.mutateAsync({ usernameOrEmail: value.usernameOrEmail });
      onSent(value.usernameOrEmail);
    }
  });

  return (
    <form.AppForm>
      <form.Form className="lg-form">
        <div className="lg-body">
          <AuthTitle>Quên mật khẩu?</AuthTitle>
          <p className="lg-text">Nhập email hoặc tên đăng nhập để nhận mã OTP.</p>

          {requestOtp.isError && errorMessage ? (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>{errorMessage}</AlertTitle>
            </Alert>
          ) : null}

          <form.AppField name="usernameOrEmail">
            {(field) => (
              <field.Input
                label="Email hoặc tên đăng nhập"
                placeholder="admin@example.com"
                autoComplete="username"
                autoFocus
              />
            )}
          </form.AppField>
        </div>

        <div className="lg-footer">
          <Button type="button" variant="ghost" className="lg-back" asChild>
            <Link to="/login">
              <ArrowLeft />
              Quay lại đăng nhập
            </Link>
          </Button>
          <form.Submit
            className="lg-submit"
            isPending={requestOtp.isPending}
            loadingText="Đang gửi..."
          >
            Gửi mã OTP
          </form.Submit>
        </div>
      </form.Form>
    </form.AppForm>
  );
}

function RecoveryVerifyForm({
  identifier,
  onDone,
  onBack
}: {
  identifier: string;
  onDone: () => void;
  onBack: () => void;
}) {
  const verifyAndResetOptions = passwordResetMutations.verifyAndReset();
  const verifyAndReset = useMutation(verifyAndResetOptions);
  const errorMessage = verifyAndResetOptions.meta?.errorMessage;

  const form = useAppForm({
    defaultValues: {
      otp: "",
      newPassword: ""
    } satisfies RecoveryVerifyFormValues as RecoveryVerifyFormValues,
    validators: {
      onSubmit: recoveryVerifySchema
    },
    onSubmit: async ({ value }) => {
      await verifyAndReset.mutateAsync({
        usernameOrEmail: identifier,
        otp: value.otp,
        newPassword: value.newPassword
      });
      onDone();
    }
  });

  return (
    <form.AppForm>
      <form.Form className="lg-form">
        <div className="lg-body">
          <AuthTitle>Đặt lại mật khẩu</AuthTitle>
          <p className="lg-text">
            Nhập mã OTP đã gửi đến <strong>{identifier}</strong> và mật khẩu mới.
          </p>

          {verifyAndReset.isError && errorMessage ? (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>{errorMessage}</AlertTitle>
            </Alert>
          ) : null}

          <form.AppField name="otp">
            {(field) => (
              <field.Input
                label="Mã OTP"
                description="Mã gồm 6 chữ số"
                placeholder="123456"
                autoComplete="one-time-code"
                autoFocus
              />
            )}
          </form.AppField>

          <form.AppField name="newPassword">
            {(field) => (
              <field.Password
                label="Mật khẩu mới"
                autoComplete="new-password"
                placeholder="••••••••"
              />
            )}
          </form.AppField>
        </div>

        <div className="lg-footer">
          <Button type="button" variant="ghost" className="lg-back" onClick={onBack}>
            <ArrowLeft />
            Đổi tài khoản
          </Button>
          <form.Submit
            className="lg-submit"
            isPending={verifyAndReset.isPending}
            loadingText="Đang đặt lại..."
          >
            Đặt lại mật khẩu
          </form.Submit>
        </div>
      </form.Form>
    </form.AppForm>
  );
}
