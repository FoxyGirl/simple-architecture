import { act, cleanup, render, screen } from '@testing-library/react';
import { StrictMode } from 'react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { configureApi, resetApi } from '~/libs/api';
import { useFeatureFlag } from '~/libs/featureFlags';
import { resetFeatureFlagsHarness } from '~/libs/featureFlags/adapters/tests/useFeatureFlagHarness';

import { FEATURE_FLAG, SERVER_MESSAGE_TYPE } from '~/constants';

import { ServerMessageListener } from '../ServerMessageListener';
import {
  createServerMessageHarness,
  type ServerMessageHarness,
} from './serverMessageHarness';

const FlagsProbe = () => {
  const isNeonCardsEnabled = useFeatureFlag(FEATURE_FLAG.NEON_CARDS);

  return <output data-testid="neon">{String(isNeonCardsEnabled)}</output>;
};

const neon = () => screen.getByTestId('neon');

describe('ServerMessageListener', () => {
  let harness: ServerMessageHarness;

  beforeEach(() => {
    resetApi();
    resetFeatureFlagsHarness();
    harness = createServerMessageHarness();
    configureApi({
      messagesPath: '/api/feature-flags/events',
      eventTypes: [SERVER_MESSAGE_TYPE.FLAGS],
      createMessageSource: harness.createMessageSource,
    });
  });

  afterEach(() => {
    cleanup();
    resetApi();
    resetFeatureFlagsHarness();
  });

  it('opens the configured connection on mount', () => {
    render(<ServerMessageListener />);

    expect(harness.sources).toHaveLength(1);
    expect(harness.last().url).toBe('/api/feature-flags/events');
    expect(harness.last().eventTypes).toEqual([SERVER_MESSAGE_TYPE.FLAGS]);
    expect(harness.last().listenerCount()).toBe(1);
  });

  it('renders nothing', () => {
    const { container } = render(<ServerMessageListener />);

    expect(container).toBeEmptyDOMElement();
  });

  it('applies a flags message and re-renders useFeatureFlag consumers', () => {
    render(
      <>
        <ServerMessageListener />
        <FlagsProbe />
      </>,
    );

    expect(neon()).toHaveTextContent('false');

    act(() => {
      harness.last().emit({
        type: SERVER_MESSAGE_TYPE.FLAGS,
        data: JSON.stringify({ [FEATURE_FLAG.NEON_CARDS]: true }),
      });
    });

    expect(neon()).toHaveTextContent('true');
  });

  it('closes the connection on unmount', () => {
    const { unmount } = render(<ServerMessageListener />);

    unmount();

    expect(harness.last().isClosed()).toBe(true);
  });

  it('leaves exactly one open connection after a StrictMode double mount', () => {
    render(
      <StrictMode>
        <ServerMessageListener />
      </StrictMode>,
    );

    expect(harness.sources.filter((source) => !source.isClosed())).toHaveLength(
      1,
    );
    expect(harness.last().isClosed()).toBe(false);
    expect(harness.last().listenerCount()).toBe(1);
  });
});
