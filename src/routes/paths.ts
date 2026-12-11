// Rutas centralizadas: las pages y organisms las usan sin importar el registro
// de módulos (evita dependencias circulares con appRoutes).
export const paths = {
    home: '/',
    requests: '/requests',
    profile: '/profile',
    login: '/login'
}
