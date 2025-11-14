"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { Controller, FormProvider, useFormContext } from "react-hook-form";

import { cn } from "@/lib/utils";

const Form = FormProvider;

const FormFieldContext = React.createContext(undefined);

const FormItemContext = React.createContext(undefined);

function useFormField() {
  const fieldContext = React.useContext(FormFieldContext);
  const itemContext = React.useContext(FormItemContext);
  const { getFieldState, formState } = useFormContext();

  if (!fieldContext) {
    throw new Error("useFormField should be used within <FormField>");
  }

  const fieldState = fieldContext.name
    ? getFieldState(fieldContext.name, formState)
    : {};

  return {
    id: itemContext?.id,
    name: fieldContext.name,
    formItemId: itemContext?.id ? `${itemContext.id}-form-item` : undefined,
    formDescriptionId: itemContext?.id
      ? `${itemContext.id}-form-item-description`
      : undefined,
    formMessageId: itemContext?.id
      ? `${itemContext.id}-form-item-message`
      : undefined,
    ...fieldState,
  };
}

const FormField = ({ ...props }) => (
  <FormFieldContext.Provider value={{ name: props.name }}>
    <Controller {...props} />
  </FormFieldContext.Provider>
);

const FormItem = React.forwardRef(function FormItem(
  { className, ...props },
  ref,
) {
  const id = React.useId();

  return (
    <FormItemContext.Provider value={{ id }}>
      <div ref={ref} className={cn("space-y-2", className)} {...props} />
    </FormItemContext.Provider>
  );
});
FormItem.displayName = "FormItem";

const FormLabel = React.forwardRef(function FormLabel(
  { className, ...props },
  ref,
) {
  const { error, formItemId } = useFormField();
  return (
    <label
      ref={ref}
      className={cn(
        "text-sm font-medium leading-none",
        error ? "text-destructive" : "",
        className,
      )}
      htmlFor={formItemId}
      {...props}
    />
  );
});
FormLabel.displayName = "FormLabel";

const FormControl = React.forwardRef(function FormControl(
  { ...props },
  ref,
) {
  const { formItemId, formDescriptionId, formMessageId, error } =
    useFormField();
  return (
    <Slot
      ref={ref}
      id={formItemId}
      aria-describedby={
        [formDescriptionId, formMessageId].filter(Boolean).join(" ") || undefined
      }
      aria-invalid={error ? "true" : "false"}
      {...props}
    />
  );
});
FormControl.displayName = "FormControl";

const FormDescription = React.forwardRef(function FormDescription(
  { className, ...props },
  ref,
) {
  const { formDescriptionId } = useFormField();
  return (
    <p
      ref={ref}
      id={formDescriptionId}
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
});
FormDescription.displayName = "FormDescription";

const FormMessage = React.forwardRef(function FormMessage(
  { className, children, ...props },
  ref,
) {
  const { formMessageId, error } = useFormField();
  const body = error ? String(error.message) : children;

  if (!body) {
    return null;
  }

  return (
    <p
      ref={ref}
      id={formMessageId}
      className={cn("text-sm font-medium text-destructive", className)}
      {...props}
    >
      {body}
    </p>
  );
});
FormMessage.displayName = "FormMessage";

export {
  Form,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
  FormField,
  useFormField,
};
