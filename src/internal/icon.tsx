/**
 * A bare registry icon, for markup that prints the icon's `<svg>` straight
 * into a part (as LUC's `IconRegistry::render()` does), without the design
 * system's `.apui-icon` wrapper.
 *
 * @internal
 */

import { ICON_SVG_ATTRIBUTES, resolveIcon } from '@artisanpack-ui/behavior/icons';
import type { ReactElement, SVGProps } from 'react';

const SVG_PROPS = Object.fromEntries(
  Object.entries(ICON_SVG_ATTRIBUTES).map(([name, value]) => [
    name.startsWith('aria-')
      ? name
      : name.replace(/-([a-z])/g, (_, char: string) => char.toUpperCase()),
    value,
  ]),
) as SVGProps<SVGSVGElement>;

/**
 * The `<svg>` of a registered icon, or nothing when the name isn't registered.
 *
 * @param props - The icon name.
 * @returns The svg.
 */
export function IconSvg({ name }: { name: string }): ReactElement | null {
  const body = resolveIcon(name);

  if (undefined === body) {
    return null;
  }

  return <svg {...SVG_PROPS} dangerouslySetInnerHTML={{ __html: body }} />;
}
