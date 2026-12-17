import { describe, expect, it } from 'vitest';

import { ANALYTICS_EVENT } from '~/libs/analytics';

import { EVENT_KIND } from '../../../constants';
import { describeEvent } from '../describeEvent';
import { eventKind } from '../eventKind';

// Timeline descriptions derive from the catalog name and stamped payload.
describe('describeEvent', () => {
  it('describes navigation and boot events', () => {
    expect(describeEvent(ANALYTICS_EVENT.APP_BOOT, {})).toBe(
      'App session started',
    );
    expect(
      describeEvent(ANALYTICS_EVENT.PAGE_VIEW, { path: '/favorites' }),
    ).toBe('Opened the page /favorites');
    expect(
      describeEvent(ANALYTICS_EVENT.GENRE_FILTER_CHANGE, { genre: 'Drama' }),
    ).toBe('Changed the genre filter to Drama');
    expect(describeEvent(ANALYTICS_EVENT.PAGE_CHANGE, { page: 2 })).toBe(
      'Moved to page 2',
    );
    expect(
      describeEvent(ANALYTICS_EVENT.SHOW_DETAILS_OPEN, { showName: 'Banana' }),
    ).toBe('Opened details for Banana');
    expect(
      describeEvent(ANALYTICS_EVENT.SHOW_EXTERNAL_LINK_CLICK, {
        showName: 'Banana',
        url: 'https://example.com',
      }),
    ).toBe('Clicked an external link for Banana');
  });

  it('describes search, favorite, account and flag events', () => {
    expect(
      describeEvent(ANALYTICS_EVENT.SEARCH_INPUT, { query: 'breaking' }),
    ).toBe('Typed a search: "breaking"');
    expect(
      describeEvent(ANALYTICS_EVENT.SEARCH_SUBMIT, { query: 'breaking bad' }),
    ).toBe('Performed a search: "breaking bad"');
    expect(
      describeEvent(ANALYTICS_EVENT.FAVORITE_ADD, { showName: 'Breaking Bad' }),
    ).toBe('Added to favorites: Breaking Bad');
    expect(
      describeEvent(ANALYTICS_EVENT.FAVORITE_REMOVE, {
        showName: 'Breaking Bad',
      }),
    ).toBe('Removed from favorites: Breaking Bad');
    expect(describeEvent(ANALYTICS_EVENT.SIGN_IN, { email: 'a@b.c' })).toBe(
      'Signed in',
    );
    expect(
      describeEvent(ANALYTICS_EVENT.SIGN_IN_ERROR, { message: 'offline' }),
    ).toBe('Sign-in failed: offline');
    expect(describeEvent(ANALYTICS_EVENT.SIGN_OUT, {})).toBe('Signed out');
    expect(
      describeEvent(ANALYTICS_EVENT.FLAG_CREATE, { flagName: 'dark_mode' }),
    ).toBe('Created a feature flag: dark_mode');
    expect(
      describeEvent(ANALYTICS_EVENT.FLAG_TOGGLE, { flagName: 'dark_mode' }),
    ).toBe('Toggled a feature flag: dark_mode');
    expect(
      describeEvent(ANALYTICS_EVENT.FLAG_DELETE, { flagName: 'dark_mode' }),
    ).toBe('Deleted a feature flag: dark_mode');
    expect(
      describeEvent(ANALYTICS_EVENT.ANALYTICS_USER_SELECT, {
        userId: 'user@test.dev',
      }),
    ).toBe('Selected "user@test.dev" in Analytics');
    expect(
      describeEvent(ANALYTICS_EVENT.TICKET_PURCHASED, {
        showName: 'Space Tour',
        hallName: 'Hall 2 · Orion',
        showtimeLabel: 'Sun, Dec 20 · 12:30',
        seat: 'C5',
      }),
    ).toBe(
      'Bought a ticket for Space Tour — Hall 2 · Orion, Sun, Dec 20 · 12:30, seat C5',
    );
    expect(
      describeEvent(ANALYTICS_EVENT.TICKET_PURCHASED, {
        showName: 'Space Tour',
        hallName: 'Hall 2 · Orion',
        showtimeLabel: 'Sun, Dec 20 · 12:30',
        seats: 'C5, C6',
        ticketCount: 2,
      }),
    ).toBe(
      'Bought a ticket for Space Tour — Hall 2 · Orion, Sun, Dec 20 · 12:30, seats C5, C6 (2 tickets)',
    );
  });

  it('shows an unknown event name as-is', () => {
    expect(describeEvent('legacy_ping', { whatever: 1 })).toBe('legacy_ping');
  });
});

describe('eventKind', () => {
  it('maps catalog names onto the timeline accent kinds', () => {
    expect(eventKind(ANALYTICS_EVENT.PAGE_VIEW)).toBe(EVENT_KIND.BROWSING);
    expect(eventKind(ANALYTICS_EVENT.ANALYTICS_USER_SELECT)).toBe(
      EVENT_KIND.BROWSING,
    );
    expect(eventKind(ANALYTICS_EVENT.SEARCH_SUBMIT)).toBe(EVENT_KIND.SEARCH);
    expect(eventKind(ANALYTICS_EVENT.FAVORITE_ADD)).toBe(EVENT_KIND.FAVORITES);
    expect(eventKind(ANALYTICS_EVENT.SIGN_OUT)).toBe(EVENT_KIND.ACCOUNT);
    expect(eventKind(ANALYTICS_EVENT.FLAG_CREATE)).toBe(EVENT_KIND.FLAGS);
  });

  it('keeps the new ticket event on the unknown kind', () => {
    expect(eventKind(ANALYTICS_EVENT.TICKET_PURCHASED)).toBe(
      EVENT_KIND.UNKNOWN,
    );
  });

  it('falls back to the unknown kind for foreign names', () => {
    expect(eventKind('legacy_ping')).toBe(EVENT_KIND.UNKNOWN);
  });
});
