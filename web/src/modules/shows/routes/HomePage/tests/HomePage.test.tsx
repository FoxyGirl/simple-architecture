import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/libs/api';
import { stubApi } from '~/test/api-mock';

import { renderHomePage } from '../../../../../test/home-flow';

// An unmounted HomePage still syncs the favorites summary; keep the suite off
// the network (happy-dom resolves the relative URL against localhost).
vi.mock('~/libs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/api')>();

  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

describe('HomePage', () => {
  beforeEach(() => {
    api.mockReset();
    stubApi(api);
  });

  it('renders the search input', async () => {
    const user = userEvent.setup();
    renderHomePage();

    const input = screen.getByRole('textbox', { name: 'Search for TV shows' });
    await user.type(input, 'office');

    expect(input).toHaveValue('office');
  });
});
