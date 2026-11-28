import type { ReactNode } from 'react'

export interface FieldA11yProps {
  id: string
  'aria-invalid': boolean
  'aria-describedby'?: string
}

interface FormFieldProps {
  id: string
  label: string
  error?: string
  children: (a11yProps: FieldA11yProps) => ReactNode
}

function FormField({ id, label, error, children }: FormFieldProps) {
  const errorId = `${id}-error`

  return (
    <div className="flex flex-column gap-2">
      <label htmlFor={id}>{label}</label>
      {children({
        id,
        'aria-invalid': Boolean(error),
        'aria-describedby': error ? errorId : undefined,
      })}
      {error && (
        <small id={errorId} className="text-red-600">
          {error}
        </small>
      )}
    </div>
  )
}

export default FormField
