import { describe, expect, it } from 'vitest';

import { isAnalyticsViewerEmail } from '../isAnalyticsViewerEmail';

// The viewer rule of the analytics page (PRD 015): any email containing the
// substring `admin`, in any case, may open the viewer — distinct from the
// ADMIN_EMAILS allowlist the admin panel gates on.
describe('isAnalyticsViewerEmail', () => {
  it('accepts emails containing admin in any case', () => {
    expect(isAnalyticsViewerEmail('admin@test.dev')).toBe(true);
    expect(isAnalyticsViewerEmail('TeAm.AdMin@test.dev')).toBe(true);
    expect(isAnalyticsViewerEmail('ada.admin@example.com')).toBe(true);
    expect(isAnalyticsViewerEmail('administrator@example.com')).toBe(true);
  });

  it('rejects emails without the substring and missing emails', () => {
    expect(isAnalyticsViewerEmail('user@test.dev')).toBe(false);
    expect(isAnalyticsViewerEmail('')).toBe(false);
    expect(isAnalyticsViewerEmail(null)).toBe(false);
  });
});
