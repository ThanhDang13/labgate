import { createFormHook } from "@tanstack/react-form";
import { FormInput } from "@labgate/web/components/form/controls/form-input";
import { FormPassword } from "@labgate/web/components/form/controls/form-password";
import { FormTextarea } from "@labgate/web/components/form/controls/form-textarea";
import { FormSelect } from "@labgate/web/components/form/controls/form-select";
import { FormCheckbox } from "@labgate/web/components/form/controls/form-checkbox";
import { FormSwitch } from "@labgate/web/components/form/controls/form-switch";
import { FormRadioGroup } from "@labgate/web/components/form/controls/form-radio-group";
import { FormDatePicker } from "@labgate/web/components/form/controls/form-date-picker";
import { FormDateRangePicker } from "@labgate/web/components/form/controls/form-date-range-picker";
import { SubmitButton } from "@labgate/web/components/form/submit-button";
import { Form } from "@labgate/web/components/form/form";
import { fieldContext, formContext } from "@labgate/web/components/form/hooks/use-form-context";

const { useAppForm, withForm } = createFormHook({
  fieldComponents: {
    Input: FormInput,
    Password: FormPassword,
    Textarea: FormTextarea,
    Select: FormSelect,
    Checkbox: FormCheckbox,
    Switch: FormSwitch,
    RadioGroup: FormRadioGroup,
    DatePicker: FormDatePicker,
    DateRangePicker: FormDateRangePicker
  },
  formComponents: { Submit: SubmitButton, Form: Form },
  fieldContext,
  formContext
});

export { useAppForm, withForm };
