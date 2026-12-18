// `perfectionist/sort-imports` configuration shared by both workspaces.
//
// `groups` order IS the block order. Every category is two adjacent groups —
// absolute paths (`~/…`, `@server/…`), then relative ones (`./…`, `../…`) — so
// absolute imports are always first, while a `{ newlinesBetween: 0 }` marker
// between them keeps the category a single visual block. Any other pair of
// adjacent groups is separated by the default single blank line.
//
// `customGroups` is matched top-down, so `styles` goes first (CSS must win over
// the component catch-alls) even though its block is last, and the component
// catch-alls go last (every remaining import is a component or a neighbour of
// one).
const CATEGORIES = [
  ['libs', 'libs'],
  ['store', 'store'],
  ['hooks', 'hooks'],
  ['tasks', 'tasks'],
  ['utils', 'utils|types'],
  ['constants', 'constants'],
];

const groupsBetweenAbsoluteAndRelative = (name) => [
  `${name}Absolute`,
  { newlinesBetween: 0 },
  `${name}Relative`,
];

const categoryGroups = (name, segments) => [
  {
    groupName: `${name}Absolute`,
    elementNamePattern: `^~/(?:.*/)?(?:${segments})(?:/|$)`,
  },
  {
    groupName: `${name}Relative`,
    elementNamePattern: `^\\.\\.?/(?:.*/)?(?:${segments})(?:/|$)`,
  },
];

export const importOrder = [
  'error',
  {
    type: 'alphabetical',
    order: 'asc',
    newlinesBetween: 1,
    newlinesInside: 0,
    internalPattern: ['^~', '^@server'],
    sortSideEffects: false,
    groups: [
      'builtin',
      'external',
      ...CATEGORIES.flatMap(([name]) => groupsBetweenAbsoluteAndRelative(name)),
      ...groupsBetweenAbsoluteAndRelative('components'),
      'styles',
      'unknown',
    ],
    customGroups: [
      { groupName: 'styles', elementNamePattern: '\\.css$' },
      ...CATEGORIES.flatMap(([name, segments]) =>
        categoryGroups(name, segments),
      ),
      {
        groupName: 'componentsAbsolute',
        elementNamePattern: '^(?:~|@server)(?:/|$)',
      },
      { groupName: 'componentsRelative', elementNamePattern: '^\\.' },
    ],
  },
];
