import type { GetProp, MenuProps } from 'antd'
import { useEffect } from 'react'
import { ConfigProvider, theme } from 'antd'
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom'
import { AppShellTemplate } from './templates/AppShellTemplate'
import { ThemeProvider } from './context/ThemeContext'
import { useTheme } from './context/ThemeContextStore'
import { BrandLogo } from './components/atoms/BrandLogo/BrandLogo'
import { appRoutes } from './routes/appRoutes'
import { paths } from './routes/paths'
import { useAppDispatch, useAppSelector } from './state/hooks'
import { logout, restoreSession, selectAuthUser } from './state/slices/authSlice'
import { ActionButton } from './components/atoms/ActionButton/ActionButton'
import { LogIn, LogOut } from 'lucide-react'

type MenuItem = GetProp<MenuProps, 'items'>[number]

const sideBarItems: MenuItem[] = appRoutes.flatMap(({ path, menu }) =>
  menu ? [{ key: path, icon: menu.icon, label: <Link to={path}>{menu.label}</Link> }] : []
)

const desktopMenuItems = appRoutes.flatMap(({ path, menu }) =>
  menu && path !== paths.login
    ? [{ key: path, icon: menu.icon, label: <Link to={path}>{menu.label}</Link> }]
    : []
)

// Resalta el módulo activo también en sus subrutas (/orders/15 → Orders)
const getSelectedMenuKeys = (pathname: string): string[] => {
  const match = appRoutes
    .filter(({ path, menu }) => menu && (pathname === path || (path !== '/' && pathname.startsWith(`${path}/`))))
    .sort((a, b) => b.path.length - a.path.length)[0]
  return match ? [match.path] : []
}

const AppContent = () => {
  const { isDarkMode } = useTheme()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const user = useAppSelector(selectAuthUser)
  const visibleSideBarItems = sideBarItems.filter(
    item => item && typeof item === 'object' && 'key' in item && (
      item.key !== paths.profile || user?.role === 'SUPER_USER'
    )
  )
  const visibleMenuItems = desktopMenuItems.filter(
    item => item.key !== paths.profile || user?.role === 'SUPER_USER'
  )

  useEffect(() => {
    dispatch(restoreSession())
  }, [dispatch])

  const handleAuthAction = () => {
    if (user) {
      dispatch(logout()).then(result => {
        if (logout.fulfilled.match(result)) navigate(paths.home)
      })
      return
    }

    navigate(paths.login)
  }

  return (
    <ConfigProvider theme={{ algorithm: isDarkMode ? theme.darkAlgorithm : theme.defaultAlgorithm }}>
      <AppShellTemplate
        logo={<BrandLogo />}
        menuItems={visibleSideBarItems}
        desktopMenuItems={visibleMenuItems}
        loginAction={
          <ActionButton
            icon={user ? <LogOut size={14} /> : <LogIn size={14} />}
            onClick={handleAuthAction}
          >
            {user ? 'Log out' : 'Login'}
          </ActionButton>
        }
        selectedKeys={getSelectedMenuKeys(pathname)}
        footer={`Balfour ©${new Date().getFullYear()}`}
      >
        <Routes>
          {appRoutes.map(({ path, element }) => (
            <Route key={path} path={path} element={element} />
          ))}
          <Route path="*" element={<h2>404 — Página no encontrada</h2>} />
        </Routes>
      </AppShellTemplate>
    </ConfigProvider>
  )
}

const App = () => (
  <ThemeProvider>
    <AppContent />
  </ThemeProvider>
)

export default App