// Application route paths

export const ROUTES = {
  HOME: '/',
  TRACK: '/track',
  TRACK_WITH_ID: '/track/:trackingNumber',
  DASHBOARD: '/dashboard',
  PRICING: '/pricing',
  LOGIN: '/login',
  REGISTER: '/register',
  ADMIN: {
    DASHBOARD: '/admin',
    DELIVERIES: '/admin/deliveries',
    USERS: '/admin/users',
    HUBS: '/admin/hubs',
    REPORTS: '/admin/reports',
  },
} as const;
