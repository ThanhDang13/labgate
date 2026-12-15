import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@yasa/react-ui/components/ui/select";
import { FormBase } from "@labgate/web/components/form/controls/form-base";
import { useFieldError } from "@labgate/web/components/form/hooks/use-field-error";
import { FormControlProps } from "@labgate/web/components/form/types";
import { Prettify } from "@labgate/web/lib/types";

export type FormSelectOption = {
  label: string;
  value: string;
  disabled?: boolean;
};

type FormSelectControlProps = Prettify<
  FormControlProps & {
    options: FormSelectOption[];
    placeholder?: string;
    disabled?: boolean;
  }
>;

export function FormSelect(props: FormSelectControlProps) {
  const { options, placeholder, disabled, ...formBaseProps } = props;
  const { field, isInvalid } = useFieldError<string>(props.errorStrategy);

  return (
    <FormBase {...formBaseProps}>
      <Select
        name={field.name}
        value={field.state.value}
        onValueChange={(value) => field.handleChange(value)}
        disabled={disabled}
      >
        <SelectTrigger id={field.name} onBlur={field.handleBlur} aria-invalid={isInvalid}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FormBase>
  );
}
