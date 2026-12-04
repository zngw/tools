function isEnabled(value: string | undefined): boolean {
  return ['true', '1', 'yes', 'on'].includes((value ?? '').trim().toLowerCase());
}

export const config = {
  app: {
    name: 'Z-TOOLS',
    version: __APP_GIT_VERSION__,
    baseUrl: import.meta.env.BASE_URL ?? '/',
    env: import.meta.env.MODE,
    showRewardButton: isEnabled(import.meta.env.VITE_SHOW_REWARD_BUTTON),
  },
  links: {
    github: 'https://github.com/zngw/tools',
  },
} as const;
