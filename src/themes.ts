import type { GlobalThemeOverrides } from 'naive-ui';

// 主色（蓝色）：明暗主题共用，改这里即可整体换色
// 其余引用处：unocss.config.ts 的 theme.colors.primary、index.html 的 theme-color、public/favicon.svg
export const primaryColor = '#2080f0';

const primaryOverrides = {
  primaryColor: `${primaryColor}FF`,
  primaryColorHover: '#4098fcFF',
  primaryColorPressed: '#0c60c0FF',
  primaryColorSuppl: '#2086f7FF',
};

export const lightThemeOverrides: GlobalThemeOverrides = {
  common: primaryOverrides,

  Menu: {
    itemHeight: '32px',
  },

  Layout: { color: '#f1f5f9' },
};

export const darkThemeOverrides: GlobalThemeOverrides = {
  common: primaryOverrides,

  Notification: {
    color: '#333333',
  },

  Menu: {
    itemHeight: '32px',
  },

  Layout: {
    color: '#1c1c1c',
    siderColor: '#232323',
    siderBorderColor: 'transparent',
  },

  Card: {
    color: '#232323',
    borderColor: '#282828',
  },

  Table: {
    tdColor: '#232323',
    thColor: '#353535',
  },
};
