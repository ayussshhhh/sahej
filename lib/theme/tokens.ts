export const colors = {
  canvas: '#101010',
  surface: '#202020',
  selected: '#343434',
  unresolved: '#D5B582',
  error: '#FFB4AB',
  surfaceElevated: '#161D20',
  border: '#303030',
  text: { primary: '#F5F5F5', muted: '#A3A3A3' },
  accent: '#163C36',
  state: { confirmed: '#163C36', unresolved: '#3B2B17', private: '#252B36' },
  tint: {
    umber: '#2B1F14',
    plum: '#241B2F',
    oxblood: '#2F191C',
    forest: '#142720',
    slate: '#152230',
  },
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const layout = { gutter: 20, controlRadius: 28, cardRadius: 26, sheetRadius: 32, touchTarget: 48 } as const;

export const typography = {
  button: { fontFamily: 'BitcountGridSingle_600SemiBold', fontSize: 15, lineHeight: 21 },
  screenHeading: { fontFamily: 'BitcountGridDouble_400Regular', fontSize: 32, lineHeight: 38 },
  sectionHeading: { fontFamily: 'BitcountGridSingle_400Regular', fontSize: 22, lineHeight: 28 },
  linkTitle: { fontFamily: 'BitcountGridSingle_600SemiBold', fontSize: 16, lineHeight: 22 },
  body: { fontFamily: 'BitcountGridSingle_400Regular', fontSize: 16, lineHeight: 24 },
  memory: { fontFamily: 'BitcountGridSingle_400Regular', fontSize: 20, lineHeight: 30 },
  metadata: { fontFamily: 'BitcountGridSingle_500Medium', fontSize: 13, lineHeight: 18 },
} as const;
