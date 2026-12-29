import type { ComputedRef, InjectionKey } from 'vue';

/** What a form field tells the control placed inside it. */
export interface FormFieldContext {
  controlId: string;
  describedBy: ComputedRef<string | undefined>;
  invalid: ComputedRef<boolean>;
  required: ComputedRef<boolean>;
}

export const formFieldKey: InjectionKey<FormFieldContext> = Symbol('form-field');
