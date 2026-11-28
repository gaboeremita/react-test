import { Outlet } from 'react-router'

import { Button } from 'primereact/button'
import { ConfirmDialog } from 'primereact/confirmdialog'
import { Toolbar } from 'primereact/toolbar'

import ToastHost from '../components/ToastHost'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { logout, selectUser } from '../store/slices/authSlice'

export default function AppLayout() {
  const dispatch = useAppDispatch()
  const user = useAppSelector(selectUser)

  return (
    <>
      <header>
        <Toolbar
          className="border-noround"
          start={
            <span className="text-xl font-semibold">
              Panel de publicaciones
            </span>
          }
          end={
            <div className="flex align-items-center gap-3">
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
      </header>
      <main className="p-4">
        <Outlet />
      </main>
      <ToastHost />
      <ConfirmDialog />
    </>
  )
}
