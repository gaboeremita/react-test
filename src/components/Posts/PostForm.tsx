import { Controller, useForm } from 'react-hook-form'

import { Button } from 'primereact/button'
import { InputText } from 'primereact/inputtext'
import { InputTextarea } from 'primereact/inputtextarea'

import type { PostFormValues } from '../../types/post'
import FormField from '../FormField'
import PostTagsInput from './PostTagsInput'

interface PostFormProps {
  initialValues?: PostFormValues
  onSubmit: (values: PostFormValues) => void
  onCancel: () => void
  isSubmitting?: boolean
  submitRequiresChanges?: boolean
}

const EMPTY_POST_FORM_VALUES: PostFormValues = { title: '', body: '', tags: [] }

export default function PostForm({
  initialValues = EMPTY_POST_FORM_VALUES,
  onSubmit,
  onCancel,
  isSubmitting = false,
  submitRequiresChanges = false,
}: PostFormProps) {
  const {
    control,
    handleSubmit,
    formState: { isDirty: hasChanges },
  } = useForm<PostFormValues>({
    defaultValues: initialValues,
  })

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="p-fluid flex flex-column gap-3"
    >
      <Controller
        name="title"
        control={control}
        rules={{
          validate: (title) => title.trim() !== '' || 'Ingrese un título',
        }}
        render={({ field, fieldState }) => (
          <FormField
            id="title"
            label="Título"
            error={fieldState.error?.message}
          >
            {(accessibilityProps) => (
              <InputText
                {...field}
                {...accessibilityProps}
                invalid={fieldState.invalid}
              />
            )}
          </FormField>
        )}
      />

      <Controller
        name="body"
        control={control}
        rules={{
          validate: (body) => body.trim() !== '' || 'Ingrese el contenido',
        }}
        render={({ field, fieldState }) => (
          <FormField
            id="body"
            label="Contenido"
            error={fieldState.error?.message}
          >
            {(accessibilityProps) => (
              <InputTextarea
                {...field}
                {...accessibilityProps}
                rows={6}
                autoResize
                invalid={fieldState.invalid}
              />
            )}
          </FormField>
        )}
      />

      <Controller
        name="tags"
        control={control}
        render={({ field }) => (
          <FormField id="tags" label="Tags">
            {({ id }) => (
              <PostTagsInput
                inputId={id}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            )}
          </FormField>
        )}
      />

      <div className="flex justify-content-end gap-2">
        <Button
          type="button"
          label="Cancelar"
          outlined
          onClick={onCancel}
          className="w-auto"
        />
        <Button
          type="submit"
          label="Guardar"
          loading={isSubmitting}
          disabled={submitRequiresChanges && !hasChanges}
          className="w-auto"
        />
      </div>
    </form>
  )
}
