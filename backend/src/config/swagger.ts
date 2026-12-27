export const swaggerDocument = {
  openapi: '3.0.3',
  info: {
    title: 'SINVERSE DOOMSDAY API',
    version: '1.0.0',
    description:
      'MongoDB-backed REST API for SINVERSE DOOMSDAY — THE WORLD ENDS. THE SINVERSE BEGINS.',
  },
  servers: [{ url: '/api', description: 'API Base Path' }],
  components: {
    securitySchemes: {
      cookieAuth: {
        type: 'apiKey',
        in: 'cookie',
        name: 'accessToken',
      },
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  paths: {
    '/health': {
      get: { summary: 'Health & MongoDB status check', responses: { '200': { description: 'OK' } } },
    },
    '/auth/register': {
      post: { summary: 'Register a new participant', responses: { '201': { description: 'Created' } } },
    },
    '/auth/login': {
      post: { summary: 'Authenticate user and set HTTP-only cookies', responses: { '200': { description: 'OK' } } },
    },
    '/auth/refresh': {
      post: { summary: 'Rotate refresh token and issue new access token', responses: { '200': { description: 'OK' } } },
    },
    '/auth/logout': {
      post: { summary: 'Logout and revoke refresh token', responses: { '200': { description: 'OK' } } },
    },
    '/auth/forgot-password': {
      post: { summary: 'Request password reset email', responses: { '200': { description: 'OK' } } },
    },
    '/auth/reset-password': {
      post: { summary: 'Reset password using token', responses: { '200': { description: 'OK' } } },
    },
    '/auth/me': {
      get: { summary: 'Get authenticated user profile', responses: { '200': { description: 'OK' } } },
    },
    '/events': {
      get: { summary: 'List all SINVERSE DOOMSDAY events', responses: { '200': { description: 'OK' } } },
    },
    '/events/{slug}': {
      get: { summary: 'Get event details by slug', responses: { '200': { description: 'OK' } } },
    },
    '/registrations': {
      post: { summary: 'Create event registration with individual participant documents', responses: { '201': { description: 'Created' } } },
    },
    '/registrations/my': {
      get: { summary: 'Get current user registrations', responses: { '200': { description: 'OK' } } },
    },
    '/registrations/{registrationId}': {
      get: { summary: 'Get registration details and QR passes', responses: { '200': { description: 'OK' } } },
    },
    '/registrations/{registrationId}/cancel': {
      post: { summary: 'Cancel registration', responses: { '200': { description: 'OK' } } },
    },
    '/payments/create-order': {
      post: { summary: 'Create Razorpay order or offline pending payment', responses: { '201': { description: 'Created' } } },
    },
    '/payments/verify': {
      post: { summary: 'Verify Razorpay payment signature and confirm registration', responses: { '200': { description: 'OK' } } },
    },
    '/payments/webhook': {
      post: { summary: 'Razorpay webhook handler', responses: { '200': { description: 'OK' } } },
    },
    '/payments/{registrationId}': {
      get: { summary: 'Get payments for a registration', responses: { '200': { description: 'OK' } } },
    },
    '/exhibitors/apply': {
      post: { summary: 'Submit Comic-Con exhibitor application', responses: { '201': { description: 'Created' } } },
    },
    '/exhibitors': {
      get: { summary: 'List approved & published Comic-Con exhibitors', responses: { '200': { description: 'OK' } } },
    },
    '/exhibitors/{id}': {
      get: { summary: 'Get published exhibitor details', responses: { '200': { description: 'OK' } } },
    },
    '/admin/dashboard': {
      get: { summary: 'Admin dashboard metrics', responses: { '200': { description: 'OK' } } },
    },
    '/admin/registrations': {
      get: { summary: 'Admin list all registrations', responses: { '200': { description: 'OK' } } },
    },
    '/admin/payments': {
      get: { summary: 'Admin list all payments', responses: { '200': { description: 'OK' } } },
    },
    '/admin/payments/{id}/verify': {
      patch: { summary: 'Admin verify offline payment', responses: { '200': { description: 'OK' } } },
    },
    '/admin/events/{id}': {
      patch: { summary: 'Admin update event details', responses: { '200': { description: 'OK' } } },
    },
    '/admin/exhibitors': {
      get: { summary: 'Admin list exhibitor applications and exhibitors', responses: { '200': { description: 'OK' } } },
    },
    '/admin/exhibitors/{id}': {
      patch: { summary: 'Admin approve/reject/publish exhibitor', responses: { '200': { description: 'OK' } } },
    },
    '/admin/announcements': {
      post: { summary: 'Admin publish announcement', responses: { '201': { description: 'Created' } } },
    },
    '/admin/check-in': {
      post: { summary: 'Admin QR check-in participant', responses: { '201': { description: 'Checked in' } } },
    },
  },
};
