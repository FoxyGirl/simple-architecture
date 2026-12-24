import { describe, expect, it } from 'vitest';

import { buildWebChannelDetails } from '../buildWebChannelDetails';

describe('buildWebChannelDetails', () => {
  it('narrows a full channel to the dialog block', () => {
    expect(
      buildWebChannelDetails({
        webChannel: {
          id: 1,
          name: 'Stream One',
          country: { name: 'US', code: 'US' },
          officialSite: 'https://stream.one',
        },
      }),
    ).toEqual({
      name: 'Stream One',
      country: 'US · US',
      site: 'https://stream.one',
      hasSite: true,
    });
  });

  it('falls back to the no-data dash without a channel', () => {
    const details = buildWebChannelDetails({ webChannel: null });

    expect(details.name).toBe('—');
    expect(details.site).toBe('');
    expect(details.hasSite).toBe(false);
  });

  it('flags a missing official site', () => {
    const details = buildWebChannelDetails({
      webChannel: { id: 2, name: 'No Site', country: null, officialSite: null },
    });

    expect(details.hasSite).toBe(false);
    expect(details.site).toBe('');
  });
});
