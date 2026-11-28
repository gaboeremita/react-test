import { Controller, useForm } from 'react-hook-form'

import { Button } from 'primereact/button'
import { InputText } from 'primereact/inputtext'
import { Message } from 'primereact/message'
import { Password } from 'primereact/password'

import type { LoginCredentials } from '../../types/auth'
import FormField from '../FormField'

interface LoginFormProps {
  onSubmit: (credentials: LoginCredentials) => void
  isLoading?: boolean
  errorMessage?: string
}

const DEFAULT_VALUES: LoginCredentials = { username: '', password: '' }

export default function LoginForm({
  onSubmit,
  isLoading = false,
  errorMessage,
}: LoginFormProps) {
  const { control, handleSubmit } = useForm<LoginCredentials>({
    defaultValues: DEFAULT_VALUES,
  })

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="p-fluid flex flex-column gap-3"
    >
      {errorMessage && <Message severity="error" text={errorMessage} />}

      <Controller
        name="username"
        control={control}
        rules={{ required: 'Ingrese su usuario' }}
        render={({ field, fieldState }) => (
          <FormField
            id="username"
            label="Usuario"
            error={fieldState.error?.message}
          >
            {(a11yProps) => (
              <InputText
                {...field}
                {...a11yProps}
                autoComplete="username"
                invalid={fieldState.invalid}
              />
            )}
          </FormField>
        )}
      />

      <Controller
        name="password"
        control={control}
        rules={{ required: 'Ingrese su contraseña' }}
        render={({ field, fieldState }) => (
          <FormField
            id="password"
            label="Contraseña"
            error={fieldState.error?.message}
          >
            {({ id, ...ariaProps }) => (
              <Password
                {...ariaProps}
                inputId={id}
                inputRef={field.ref}
                name={field.name}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                autoComplete="current-password"
                invalid={fieldState.invalid}
                feedback={false}
                toggleMask
              />
            )}
          </FormField>
        )}
      />

      <Button type="submit" label="Iniciar sesión" loading={isLoading} />
    </form>
  )
}
