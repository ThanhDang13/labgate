import {
  changePasswordContract,
  createUserContract,
  deleteUserContract,
  requestPasswordResetContract,
  updateUserContract,
  verifyOtpAndResetPasswordContract
} from "@labgate/contracts-http/identity";
import type { listUsersContract } from "@labgate/contracts-http/identity";
import type { InferBodyInput, InferQuery } from "@yasa/dsl-http";
import {
  changePasswordFn,
  createUserFn,
  deleteUserFn,
  listUsersFn,
  requestPasswordResetFn,
  updateUserFn,
  verifyOtpAndResetPasswordFn
} from "@labgate/web/lib/api/identity";
import { mutationOptions, queryOptions } from "@tanstack/react-query";

export const usersOptions = (data: InferQuery<typeof listUsersContract>) =>
  queryOptions({ queryKey: ["users", data], queryFn: () => listUsersFn({ data }) });

export const userMutations = {
  create: () =>
    mutationOptions({
      mutationFn: (body: InferBodyInput<typeof createUserContract>) => createUserFn({ data: body }),
      meta: {
        successMessage: "Tạo người dùng thành công",
        errorMessage: "Tạo người dùng thất bại",
        invalidatesQuery: [["users"]]
      }
    }),

  update: () =>
    mutationOptions({
      mutationFn: (input: {
        params: { id: string };
        body: InferBodyInput<typeof updateUserContract>;
      }) => updateUserFn({ data: input }),
      meta: {
        successMessage: "Cập nhật người dùng thành công",
        errorMessage: "Cập nhật người dùng thất bại",
        invalidatesQuery: [["users"]]
      }
    }),

  delete: () =>
    mutationOptions({
      mutationFn: (params: { id: string }) => deleteUserFn({ data: params }),
      meta: {
        successMessage: "Xóa người dùng thành công",
        errorMessage: "Xóa người dùng thất bại",
        invalidatesQuery: [["users"]]
      }
    }),

  changePassword: () =>
    mutationOptions({
      mutationFn: (input: {
        params: { id: string };
        body: InferBodyInput<typeof changePasswordContract>;
      }) => changePasswordFn({ data: input }),
      meta: {
        successMessage: "Đổi mật khẩu thành công",
        errorMessage: "Đổi mật khẩu thất bại"
      }
    })
};

export const passwordResetMutations = {
  requestOtp: () =>
    mutationOptions({
      mutationFn: (body: InferBodyInput<typeof requestPasswordResetContract>) =>
        requestPasswordResetFn({ data: body }),
      meta: {
        successMessage: "Đã gửi mã OTP. Vui lòng kiểm tra email của bạn.",
        errorMessage: "Không gửi được mã OTP. Vui lòng thử lại."
      }
    }),

  verifyAndReset: () =>
    mutationOptions({
      mutationFn: (body: InferBodyInput<typeof verifyOtpAndResetPasswordContract>) =>
        verifyOtpAndResetPasswordFn({ data: body }),
      meta: {
        successMessage: "Đặt lại mật khẩu thành công. Bạn có thể đăng nhập bằng mật khẩu mới.",
        errorMessage: "Không đặt lại được mật khẩu. Vui lòng kiểm tra lại mã OTP."
      }
    })
};
