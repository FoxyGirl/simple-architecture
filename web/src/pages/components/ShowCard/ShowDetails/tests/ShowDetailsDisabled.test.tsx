import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ShowDetails } from '..';

import { show } from '../../tests/show';

vi.mock(import('~/constants'), async (importOriginal) => {
  const actual = await importOriginal();

  return { ...actual, isShowDetailsEnabled: false };
});

describe('ShowDetails feature flag', () => {
  afterEach(cleanup);

  it('renders no trigger and no dialog while the feature is off', () => {
    const { container } = render(<ShowDetails show={show()} />);

    expect(container).toBeEmptyDOMElement();
    expect(
      screen.queryByRole('button', { name: 'View details for Show One' }),
    ).not.toBeInTheDocument();
  });
});
