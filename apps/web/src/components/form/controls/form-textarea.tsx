import { Textarea } from "@yasa/react-ui/components/ui/textarea";
import { FormBase } from "@labgate/web/components/form/controls/form-base";
import { useFieldError } from "@labgate/web/components/form/hooks/use-field-error";
import { FormControlProps } from "@labgate/web/components/form/types";
import { Prettify } from "@labgate/web/lib/types";

type FormTextareaControlProps = Prettify<
  FormControlProps & { placeholder?: string; rows?: number; disabled?: boolean; className?: string }
>;

export function FormTextarea(props: FormTextareaControlProps) {
  const { placeholder, rows, disabled, className, ...formBaseProps } = props;
  const { field, isInvalid } = useFieldError<string>(props.errorStrategy);

  return (
    <FormBase {...formBaseProps}>
      <Textarea
        id={field.name}
        name={field.name}
        value={field.state.value}
        onBlur={field.handleBlur}
        onChange={(e) => field.handleChange(e.target.value)}
        aria-invalid={isInvalid}
        placeholder={placeholder}
        className={className}
        rows={rows}
        disabled={disabled}
      />
    </FormBase>
  );
}
