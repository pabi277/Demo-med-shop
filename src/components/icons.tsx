import type { FC } from 'hono/jsx';

/**
 * Inline SVG subset adapted from @tabler/icons 3.59.0 under MIT.
 * The one-page sprite keeps rendered icons compact and avoids external assets.
 */
export type IconName =
  | 'medical-cross'
  | 'menu'
  | 'x'
  | 'brand-whatsapp'
  | 'check'
  | 'alert-circle'
  | 'info-circle'
  | 'circle-check'
  | 'stethoscope'
  | 'heart-rate-monitor'
  | 'arrow-up-right';

const ICON_PATHS: Record<IconName, readonly string[]> = {
  'medical-cross': [
    'M13 3a1 1 0 0 1 1 1v4.535l3.928 -2.267a1 1 0 0 1 1.366 .366l1 1.732a1 1 0 0 1 -.366 1.366l-3.927 2.268l3.927 2.269a1 1 0 0 1 .366 1.366l-1 1.732a1 1 0 0 1 -1.366 .366l-3.928 -2.269v4.536a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1v-4.536l-3.928 2.268a1 1 0 0 1 -1.366 -.366l-1 -1.732a1 1 0 0 1 .366 -1.366l3.927 -2.268l-3.927 -2.268a1 1 0 0 1 -.366 -1.366l1 -1.732a1 1 0 0 1 1.366 -.366l3.928 2.267v-4.535a1 1 0 0 1 1 -1h2',
  ],
  menu: ['M4 8l16 0', 'M4 16l16 0'],
  x: ['M18 6l-12 12', 'M6 6l12 12'],
  'brand-whatsapp': [
    'M3 21l1.65 -3.8a9 9 0 1 1 3.4 2.9l-5.05 .9',
    'M9 10a.5 .5 0 0 0 1 0v-1a.5 .5 0 0 0 -1 0v1a5 5 0 0 0 5 5h1a.5 .5 0 0 0 0 -1h-1a.5 .5 0 0 0 0 1',
  ],
  check: ['M5 12l5 5l10 -10'],
  'alert-circle': [
    'M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0',
    'M12 8v4',
    'M12 16h.01',
  ],
  'info-circle': [
    'M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0',
    'M12 9h.01',
    'M11 12h1v4h1',
  ],
  'circle-check': [
    'M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0',
    'M9 12l2 2l4 -4',
  ],
  stethoscope: [
    'M6 4h-1a2 2 0 0 0 -2 2v3.5a5.5 5.5 0 0 0 11 0v-3.5a2 2 0 0 0 -2 -2h-1',
    'M8 15a6 6 0 1 0 12 0v-3',
    'M11 3v2',
    'M6 3v2',
    'M18 10a2 2 0 1 0 4 0a2 2 0 0 0 -4 0',
  ],
  'heart-rate-monitor': [
    'M3 5a1 1 0 0 1 1 -1h16a1 1 0 0 1 1 1v10a1 1 0 0 1 -1 1h-16a1 1 0 0 1 -1 -1l0 -10',
    'M7 20h10',
    'M9 16v4',
    'M15 16v4',
    'M7 10h2l2 3l2 -6l1 3h3',
  ],
  'arrow-up-right': ['M17 7l-10 10', 'M8 7l9 0l0 9'],
};

interface IconProps {
  name: IconName;
  size?: number;
  class?: string;
  strokeWidth?: number;
}

export const Icon: FC<IconProps> = ({
  name,
  size = 24,
  class: className = '',
  strokeWidth = 1.8,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width={strokeWidth}
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
    class={className}
  >
    <use href={`#tabler-icon-${name}`} />
  </svg>
);

export const IconSprite: FC = () => (
  <svg width="0" height="0" aria-hidden="true" focusable="false" class="absolute overflow-hidden">
    {Object.entries(ICON_PATHS).map(([name, paths]) => (
      <symbol key={name} id={`tabler-icon-${name}`} viewBox="0 0 24 24">
        {paths.map((path, index) => (
          <path key={`${name}-${index}`} d={path} />
        ))}
      </symbol>
    ))}
  </svg>
);
