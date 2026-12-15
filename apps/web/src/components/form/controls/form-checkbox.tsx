import { Checkbox } from "@yasa/react-ui/components/ui/checkbox";
import { FormBase } from "@labgate/web/components/form/controls/form-base";
import { useFieldError } from "@labgate/web/components/form/hooks/use-field-error";
import { FormControlProps } from "@labgate/web/components/form/types";
import { Prettify } from "@labgate/web/lib/types";

type FormCheckboxControlProps = Prettify<FormControlProps & { disabled?: boolean }>;

export function FormCheckbox(props: FormCheckboxControlProps) {
  const { disabled, ...formBaseProps } = props;
  const { field, isInvalid } = useFieldError<boolean>(props.errorStrategy);

  return (
    <FormBase {...formBaseProps} placement={formBaseProps.placement ?? "before-content"}>
      <Checkbox
        id={field.name}
        name={field.name}
        checked={field.state.value}
        onCheckedChange={(checked) => field.handleChange(checked === true)}
        onBlur={field.handleBlur}
        aria-invalid={isInvalid}
        disabled={disabled}
      />
    </FormBase>
  );
}
