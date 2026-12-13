import type { Show, ShowNetwork } from '~/types/show';

export const webChannel = (): ShowNetwork => ({
  id: 104,
  name: 'Tencent QQ',
  country: { name: 'China', code: 'CN' },
  officialSite: 'https://v.qq.com/',
});

export const show = (overrides: Partial<Show> = {}): Show =>
  ({
    id: 1,
    name: 'Show One',
    genres: ['Drama'],
    premiered: '2010-05-01',
    summary: '<p>A <b>banana</b> show.</p><p>Second paragraph.</p>',
    webChannel: webChannel(),
    ...overrides,
  }) as Show;
