import type { FC } from 'hono/jsx';

/**
 * Inline SVG subset adapted from @tabler/icons 3.59.0 under MIT.
 * The one-page sprite keeps rendered icons compact and avoids external assets.
 * Licence notice: docs/licenses/Tabler-Icons-MIT.txt (full MIT text).
 * Paths are copied verbatim from the pinned package's outline SVG files; no icon font,
 * remote asset, or client runtime is shipped. Run the reuse scan before adding more.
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
  | 'arrow-up-right'
  | 'search'
  | 'map-pin'
  | 'map'
  | 'phone'
  | 'mail'
  | 'clock'
  | 'calendar-event'
  | 'shield-check'
  | 'message-circle'
  | 'arrow-right'
  | 'chevron-down'
  | 'language'
  | 'ticket'
  | 'package'
  | 'prescription'
  | 'shopping-cart'
  | 'heartbeat'
  | 'pill'
  | 'baby-carriage'
  | 'heart-handshake'
  | 'bone'
  | 'sparkles'
  | 'ear'
  | 'building-hospital';

const ICON_PATHS: Record<IconName, readonly string[]> = {
  'medical-cross': [
    'M13 3a1 1 0 0 1 1 1v4.535l3.928 -2.267a1 1 0 0 1 1.366 .366l1 1.732a1 1 0 0 1 -.366 1.366l-3.927 2.268l3.927 2.269a1 1 0 0 1 .366 1.366l-1 1.732a1 1 0 0 1 -1.366 .366l-3.928 -2.269v4.536a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1v-4.536l-3.928 2.268a1 1 0 0 1 -1.366 -.366l-1 -1.732a1 1 0 0 1 .366 -1.366l3.927 -2.268l-3.927 -2.268a1 1 0 0 1 -.366 -1.366l1 -1.732a1 1 0 0 1 1.366 -.366l3.928 2.267v-4.535a1 1 0 0 1 1 -1h2',
  ],
  menu: [
    'M4 8l16 0',
    'M4 16l16 0',
  ],
  x: [
    'M18 6l-12 12',
    'M6 6l12 12',
  ],
  'brand-whatsapp': [
    'M3 21l1.65 -3.8a9 9 0 1 1 3.4 2.9l-5.05 .9',
    'M9 10a.5 .5 0 0 0 1 0v-1a.5 .5 0 0 0 -1 0v1a5 5 0 0 0 5 5h1a.5 .5 0 0 0 0 -1h-1a.5 .5 0 0 0 0 1',
  ],
  check: [
    'M5 12l5 5l10 -10',
  ],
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
    'M18 10a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
  ],
  'heart-rate-monitor': [
    'M3 5a1 1 0 0 1 1 -1h16a1 1 0 0 1 1 1v10a1 1 0 0 1 -1 1h-16a1 1 0 0 1 -1 -1l0 -10',
    'M7 20h10',
    'M9 16v4',
    'M15 16v4',
    'M7 10h2l2 3l2 -6l1 3h3',
  ],
  'arrow-up-right': [
    'M17 7l-10 10',
    'M8 7l9 0l0 9',
  ],
  search: [
    'M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0',
    'M21 21l-6 -6',
  ],
  'map-pin': [
    'M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0',
    'M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0',
  ],
  map: [
    'M3 7l6 -3l6 3l6 -3v13l-6 3l-6 -3l-6 3v-13',
    'M9 4v13',
    'M15 7v13',
  ],
  phone: [
    'M5 4h4l2 5l-2.5 1.5a11 11 0 0 0 5 5l1.5 -2.5l5 2v4a2 2 0 0 1 -2 2a16 16 0 0 1 -15 -15a2 2 0 0 1 2 -2',
  ],
  mail: [
    'M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-10',
    'M3 7l9 6l9 -6',
  ],
  clock: [
    'M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0',
    'M12 7v5l3 3',
  ],
  'calendar-event': [
    'M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2l0 -12',
    'M16 3l0 4',
    'M8 3l0 4',
    'M4 11l16 0',
    'M8 15h2v2h-2l0 -2',
  ],
  'shield-check': [
    'M11.46 20.846a12 12 0 0 1 -7.96 -14.846a12 12 0 0 0 8.5 -3a12 12 0 0 0 8.5 3a12 12 0 0 1 -.09 7.06',
    'M15 19l2 2l4 -4',
  ],
  'message-circle': [
    'M3 20l1.3 -3.9c-2.324 -3.437 -1.426 -7.872 2.1 -10.374c3.526 -2.501 8.59 -2.296 11.845 .48c3.255 2.777 3.695 7.266 1.029 10.501c-2.666 3.235 -7.615 4.215 -11.574 2.293l-4.7 1',
  ],
  'arrow-right': [
    'M5 12l14 0',
    'M13 18l6 -6',
    'M13 6l6 6',
  ],
  'chevron-down': [
    'M6 9l6 6l6 -6',
  ],
  language: [
    'M9 6.371c0 4.418 -2.239 6.629 -5 6.629',
    'M4 6.371h7',
    'M5 9c0 2.144 2.252 3.908 6 4',
    'M12 20l4 -9l4 9',
    'M19.1 18h-6.2',
    'M6.694 3l.793 .582',
  ],
  ticket: [
    'M15 5l0 2',
    'M15 11l0 2',
    'M15 17l0 2',
    'M5 5h14a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-3a2 2 0 0 0 0 -4v-3a2 2 0 0 1 2 -2',
  ],
  package: [
    'M12 3l8 4.5l0 9l-8 4.5l-8 -4.5l0 -9l8 -4.5',
    'M12 12l8 -4.5',
    'M12 12l0 9',
    'M12 12l-8 -4.5',
    'M16 5.25l-8 4.5',
  ],
  prescription: [
    'M6 19v-16h4.5a4.5 4.5 0 1 1 0 9h-4.5',
    'M19 21l-9 -9',
    'M13 21l6 -6',
  ],
  'shopping-cart': [
    'M4 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
    'M15 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
    'M17 17h-11v-14h-2',
    'M6 5l14 1l-1 7h-13',
  ],
  heartbeat: [
    'M19.5 13.572l-7.5 7.428l-2.896 -2.868m-6.117 -8.104a5 5 0 0 1 9.013 -3.022a5 5 0 1 1 7.5 6.572',
    'M3 13h2l2 3l2 -6l1 3h3',
  ],
  pill: [
    'M4.5 12.5l8 -8a4.94 4.94 0 0 1 7 7l-8 8a4.94 4.94 0 0 1 -7 -7',
    'M8.5 8.5l7 7',
  ],
  'baby-carriage': [
    'M6 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
    'M16 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
    'M2 5h2.5l1.632 4.897a6 6 0 0 0 5.693 4.103h2.675a5.5 5.5 0 0 0 0 -11h-.5v6',
    'M6 9h14',
    'M9 17l1 -3',
    'M16 14l1 3',
  ],
  'heart-handshake': [
    'M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572',
    'M12 6l-3.293 3.293a1 1 0 0 0 0 1.414l.543 .543c.69 .69 1.81 .69 2.5 0l1 -1a3.182 3.182 0 0 1 4.5 0l2.25 2.25',
    'M12.5 15.5l2 2',
    'M15 13l2 2',
  ],
  bone: [
    'M15 3a3 3 0 0 1 3 3a3 3 0 1 1 -2.12 5.122l-4.758 4.758a3 3 0 1 1 -5.117 2.297l0 -.177l-.176 0a3 3 0 1 1 2.298 -5.115l4.758 -4.758a3 3 0 0 1 2.12 -5.122l-.005 -.005',
  ],
  sparkles: [
    'M16 18a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2m0 -12a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2m-7 12a6 6 0 0 1 6 -6a6 6 0 0 1 -6 -6a6 6 0 0 1 -6 6a6 6 0 0 1 6 6',
  ],
  ear: [
    'M6 10a7 7 0 1 1 13 3.6a10 10 0 0 1 -2 2a8 8 0 0 0 -2 3a4.5 4.5 0 0 1 -6.8 1.4',
    'M10 10a3 3 0 1 1 5 2.2',
  ],
  'building-hospital': [
    'M3 21l18 0',
    'M5 21v-16a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v16',
    'M9 21v-4a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v4',
    'M10 9l4 0',
    'M12 7l0 4',
  ],
};

const ICON_NAME_SET = new Set<string>(Object.keys(ICON_PATHS));

/** Resolves a DB-provided icon name safely, falling back to the brand mark. */
export function resolveIconName(name: string | null | undefined): IconName {
  return name && ICON_NAME_SET.has(name) ? (name as IconName) : 'medical-cross';
}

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
