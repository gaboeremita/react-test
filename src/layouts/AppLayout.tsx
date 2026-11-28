import { Link, Outlet, useLocation, useNavigate } from 'react-router'

import { Button } from 'primereact/button'
import { ConfirmDialog } from 'primereact/confirmdialog'
import { Toolbar } from 'primereact/toolbar'

import LoadingBar from '../components/LoadingBar'
import ToastHost from '../components/ToastHost'
import { PATHS } from '../routes/paths'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { logout, selectUser } from '../store/slices/authSlice'

export default function AppLayout() {
  const dispatch = useAppDispatch()
  const user = useAppSelector(selectUser)
  const navigate = useNavigate()
  const location = useLocation()

  const isOnPostsList = location.pathname === PATHS.posts
  const hasPreviousPageInApp = location.key !== 'default'

  const goToPreviousPage = () => {
    if (hasPreviousPageInApp) {
      void navigate(-1)
    } else {
      void navigate(PATHS.posts)
    }
  }

  return (
    <>
      <header>
        <Toolbar
          className="border-noround"
          start={
            <div className="flex align-items-center gap-2">
              {!isOnPostsList && (
                <Button
                  icon="pi pi-arrow-left"
                  rounded
                  text
                  aria-label="Volver a página anterior"
                  tooltip="Volver a página anterior"
                  tooltipOptions={{ position: 'right' }}
                  onClick={goToPreviousPage}
                />
              )}
              <Link
                to={PATHS.posts}
                className="text-xl font-semibold text-color no-underline"
              >
                Panel de publicaciones
              </Link>
            </div>
          }
          end={
            <div className="flex align-items-center gap-3">
              <Link
                to={PATHS.docs}
                className="p-button p-component p-button-text no-underline"
              >
                <span className="p-button-icon p-button-icon-left pi pi-question-circle" />
                <span className="p-button-label">Ayuda</span>
              </Link>
              <span>Bienvenido(a), {user?.firstName}</span>
              <Button
                label="Cerrar sesión"
                icon="pi pi-sign-out"
                severity="secondary"
                outlined
                onClick={() => dispatch(logout())}
              />
            </div>
          }
        />
        <LoadingBar />
      </header>
      <main className="p-4">
        <Outlet />
      </main>
      <ToastHost />
      <ConfirmDialog />
    </>
  )
}
