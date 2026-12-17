// Rutas centralizadas: las pages y organisms las usan sin importar el registro
// de módulos (evita dependencias circulares con appRoutes).
export const paths = {
  home: '/',
  requests: '/requests',
  requestDetail: (id: string | number = ':id') => `/requests/${id}`,
  profile: '/profile',
  login: '/login',
};
