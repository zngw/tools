export const config = {
  app: {
    name: 'Tools',
    version: '0.1.0',
    baseUrl: import.meta.env.BASE_URL ?? '/',
    env: import.meta.env.MODE,
  },
  links: {
    github: 'https://github.com/zngw/tools',
  },
} as const;
