import { useId } from "react";
import type { ReactNode } from "react";
import "./styles.scss";

export interface ChoiceData {
  label: string;
  value: string;
  disabled?: boolean;
}

export interface FormFieldProps {
  label: string;
  name: string;
  type?:
    | "text"
    | "email"
    | "tel"
    | "url"
    | "number"
    | "password"
    | "search"
    | "date"
    | "time"
    | "datetime-local"
    | "month"
    | "week"
    | "color"
    | "range"
    | "file"
    | "textarea"
    | "select"
    | "multiselect"
    | "checkbox"
    | "radio";
  description?: ReactNode;
  /** Options for select, multiselect, checkbox and radio fields */
  choices?: ChoiceData[];
  placeholder?: string;
  defaultValue?: string;
  required?: boolean;
  disabled?: boolean;
}

export default function FormField({
  label,
  name,
  type = "text",
  description,
  choices = [],
  placeholder,
  defaultValue,
  required,
  disabled,
}: FormFieldProps) {
  const id = useId();
  const descriptionId = description ? `${id}-description` : undefined;

  const labelText = (
    <>
      {label}
      {required && (
        <span className="form-field-required" aria-hidden="true">
          {" "}
          *
        </span>
      )}
    </>
  );
  const descriptionText = description && (
    <div id={descriptionId} className="form-field-description">
      {description}
    </div>
  );

  if (type === "checkbox" || type === "radio") {
    return (
      <fieldset
        className="form-field"
        aria-describedby={descriptionId}
        disabled={disabled}
      >
        <legend className="form-field-label">{labelText}</legend>
        {descriptionText}
        <div className="form-field-choices">
          {choices.map((choice) => (
            <label key={choice.value}>
              <input
                type={type}
                name={name}
                value={choice.value}
                defaultChecked={choice.value === defaultValue}
                disabled={choice.disabled}
                required={type === "radio" && required}
              />
              {choice.label}
            </label>
          ))}
        </div>
      </fieldset>
    );
  }

  const fieldProps = {
    id,
    name,
    required,
    disabled,
    "aria-describedby": descriptionId,
  };

  return (
    <div className="form-field">
      <label htmlFor={id} className="form-field-label">
        <span>{labelText}</span>
      </label>
      {descriptionText}
      {type === "textarea" ? (
        <textarea
          {...fieldProps}
          rows={4}
          placeholder={placeholder}
          defaultValue={defaultValue}
        />
      ) : type === "select" || type === "multiselect" ? (
        <select
          {...fieldProps}
          multiple={type === "multiselect"}
          defaultValue={
            type === "multiselect"
              ? defaultValue
                ? [defaultValue]
                : []
              : (defaultValue ?? "")
          }
        >
          {type === "select" && (
            <option value="">{placeholder ?? "Choose an option"}</option>
          )}
          {choices.map((choice) => (
            <option
              key={choice.value}
              value={choice.value}
              disabled={choice.disabled}
            >
              {choice.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          {...fieldProps}
          type={type}
          placeholder={placeholder}
          defaultValue={defaultValue}
        />
      )}
    </div>
  );
}
