import { addLocale, locale } from 'primereact/api'
import { es } from 'primelocale/js/es.js'

const ARIA_OVERRIDES = { passwordHide: 'Ocultar contraseña' }

export function setupLocale() {
  addLocale('es', {
    ...es,
    chooseDate: 'Elija la fecha',
    chooseMonth: 'Elija el mes',
    chooseYear: 'Elija el año',
    aria: { ...es.aria, ...ARIA_OVERRIDES },
  })
  locale('es')
}
