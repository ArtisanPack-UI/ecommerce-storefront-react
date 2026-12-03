/**
 * `ec-gallery`: a product's images, with thumbnails, a counter and a zoom
 * lightbox.
 *
 * Mirrors ecommerce-storefront-livewire's `<x-artisanpack-ec-gallery>`. The
 * stage shows one image; a thumbnail shows another and a polite live region
 * announces it. The lightbox is the behavior engine's (`useLightbox`), so
 * its focus trap, keys and parts match the design system's ImageGallery.
 *
 * A variant change can bring up its image with a window event, as in
 * Livewire: `ecommerce-gallery-show` with `{ url, scope }`.
 *
 * @since 1.0.0
 */

import { useLightbox } from '@artisanpack-ui/behavior/react';
import { __, type StorefrontGalleryItem } from '@artisanpack-ui/ecommerce-storefront-core';
import { Badge, Button, Icon } from '@artisanpack-ui/react';
import { useEffect, useId, useRef, useState, type ReactElement } from 'react';

import { cx } from '../internal/classes';
import { Portal } from '../internal/portal';

/**
 * Props for {@link Gallery}.
 *
 * @since 1.0.0
 */
export interface GalleryProps {
  /** The images. */
  items: StorefrontGalleryItem[];
  /** The product's name, for the region's label and the lightbox title. */
  name: string;
  /** The image shown first, 0-based. */
  active?: number;
  /** Where the thumbnails go. Default `bottom`. */
  thumbnails?: 'bottom' | 'start' | 'end' | 'none';
  /** Offers the zoom lightbox. Default true. */
  zoom?: boolean;
  /** Only `ecommerce-gallery-show` events with this scope change the image. */
  scope?: string | null;
  /** The root id; the lightbox parts' ids start with it. */
  id?: string;
  className?: string;
}

/**
 * The event that brings up an image by URL.
 *
 * @since 1.0.0
 */
export const GALLERY_SHOW_EVENT = 'ecommerce-gallery-show';

/**
 * A product image gallery.
 *
 * @since 1.0.0
 *
 * @param props - The images and options.
 * @returns The gallery.
 */
export function Gallery({
  items,
  name,
  active: initial = 0,
  thumbnails = 'bottom',
  zoom = true,
  scope = null,
  id,
  className,
}: GalleryProps): ReactElement {
  const generated = `ec-gallery-${useId().replace(/[^A-Za-z0-9_-]/g, '')}`;
  const baseId = id ?? generated;
  const count = items.length;
  const [active, setActive] = useState(Math.max(0, Math.min(initial, count - 1)));
  const [announcement, setAnnouncement] = useState('');
  const [open, setOpen] = useState(false);
  const [layerDir, setLayerDir] = useState<string | undefined>(undefined);
  const root = useRef<HTMLDivElement>(null);

  const show = (index: number): void => {
    const next = (index + count) % count;
    const item = items[next];

    setActive(next);
    setAnnouncement(
      __('Image :number of :total: :alt', {
        number: next + 1,
        total: count,
        alt: item?.alt ?? '',
      }),
    );
  };

  useEffect(() => {
    const listener = (event: Event): void => {
      const detail = (event as CustomEvent<{ url?: string; scope?: string | null }>).detail ?? {};

      if (null !== scope && detail.scope !== scope) {
        return;
      }

      const index = items.findIndex((item) => item.url === detail.url || item.full === detail.url);

      if (index >= 0) {
        show(index);
      }
    };

    window.addEventListener(GALLERY_SHOW_EVENT, listener);

    return () => window.removeEventListener(GALLERY_SHOW_EVENT, listener);
  });

  const lightbox = useLightbox({
    id: baseId,
    count: Math.max(1, count),
    open,
    onOpenChange: ({ open: next }) => setOpen(next),
    index: active,
    onIndexChange: ({ index }) => {
      if (open) {
        setActive(Math.min(Math.max(index, 0), count - 1));
      }
    },
    modal: true,
  });

  if (0 === count) {
    return (
      <div className={cx('ec-gallery', 'ec-gallery--empty', className)} data-gallery="empty">
        <Icon name="image" aria-hidden="true" />
        <span className="apui-sr-only">{__('No image available')}</span>
      </div>
    );
  }

  const current = items[active] ?? items[0]!;
  const zoomLabel =
    '' !== current.alt ? __('Zoom image: :alt', { alt: current.alt }) : __('Zoom image');
  const counter = __(':index / :count', { index: active + 1, count });
  // The lightbox renders at the end of the body: give it the gallery's
  // direction, so its arrow keys follow the text.
  const zoomIn = (): void => {
    if (null !== root.current) {
      setLayerDir(getComputedStyle(root.current).direction);
    }

    setOpen(true);
  };

  return (
    <div
      ref={root}
      className={cx('ec-gallery', className)}
      id={baseId}
      role="region"
      aria-roledescription={__('gallery')}
      aria-label={__(':name images', { name })}
      data-gallery=""
      data-gallery-thumbnails={thumbnails}
    >
      <div className="ec-gallery__layout">
        <div className="ec-gallery__stage" data-gallery-stage="">
          {items.map((item, index) => (
            <img
              key={item.key}
              src={item.url}
              srcSet={item.srcset ?? undefined}
              sizes={null !== item.srcset ? '(min-width: 1024px) 50vw, 100vw' : undefined}
              width={item.width ?? 1200}
              height={item.height ?? 1200}
              alt={item.alt}
              loading={index !== initial ? 'lazy' : undefined}
              style={index !== active ? { display: 'none' } : undefined}
              decoding="async"
              className="ec-gallery__image"
              onClick={zoom ? zoomIn : undefined}
              data-gallery-image={index}
            />
          ))}

          {count > 1 ? (
            <Badge
              variant="solid"
              color="neutral"
              className="ec-gallery__counter"
              aria-hidden="true"
              data-gallery-counter=""
            >
              <span>{counter}</span>
            </Badge>
          ) : null}

          {zoom ? (
            <Button
              variant="solid"
              color="neutral"
              size="sm"
              leadingIcon="zoom-in"
              className="ec-gallery__zoom"
              aria-haspopup="dialog"
              aria-label={zoomLabel}
              onClick={zoomIn}
              data-gallery-zoom=""
            >
              {__('Zoom')}
            </Button>
          ) : null}
        </div>

        <p
          className="apui-sr-only"
          aria-live="polite"
          aria-atomic="true"
          data-gallery-announcement=""
        >
          {announcement}
        </p>

        {count > 1 && 'none' !== thumbnails ? (
          <ul role="list" className="ec-gallery__thumbnails" aria-label={__('Thumbnails')}>
            {items.map((item, index) => (
              <li key={item.key}>
                <button
                  type="button"
                  className="ec-gallery__thumbnail"
                  aria-current={index === active ? 'true' : undefined}
                  onClick={() => show(index)}
                  aria-label={__('Image :number of :total: :alt', {
                    number: index + 1,
                    total: count,
                    alt: item.alt,
                  })}
                  data-gallery-thumbnail={index}
                >
                  <img
                    src={item.url}
                    srcSet={item.srcset ?? undefined}
                    sizes={null !== item.srcset ? '128px' : undefined}
                    width={128}
                    height={128}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {zoom ? (
        <Portal>
          <div
            id={`${baseId}-layer`}
            className="ec-gallery__layer"
            dir={layerDir}
            data-gallery-lightbox=""
          >
            <div {...lightbox.getBackdropProps()} />
            <div {...lightbox.getPositionerProps()}>
              <div {...lightbox.getContentProps()} className="apui-lightbox">
                <div data-scope="image-gallery" data-part="bar" id={`${baseId}-bar`}>
                  <h2 {...lightbox.getTitleProps()} aria-live="polite">
                    {`${counter} · ${name}`}
                  </h2>
                  <Button
                    {...lightbox.getCloseTriggerProps()}
                    variant="ghost"
                    color="neutral"
                    size="sm"
                    iconOnly
                    leadingIcon="x"
                    aria-label={__('Close')}
                  />
                </div>
                <div data-scope="image-gallery" data-part="stage" id={`${baseId}-stage`}>
                  <img {...lightbox.getImageProps()} src={current.full} alt={current.alt} />
                  <Button
                    {...lightbox.getPrevTriggerProps()}
                    variant="soft"
                    color="neutral"
                    iconOnly
                    leadingIcon="chevron-left"
                    aria-label={__('Previous image')}
                    disabled={count < 2}
                  />
                  <Button
                    {...lightbox.getNextTriggerProps()}
                    variant="soft"
                    color="neutral"
                    iconOnly
                    leadingIcon="chevron-right"
                    aria-label={__('Next image')}
                    disabled={count < 2}
                  />
                </div>
                {count > 1 ? (
                  <div
                    data-scope="image-gallery"
                    data-part="thumbs"
                    id={`${baseId}-thumbs`}
                    role="group"
                    aria-label={__('Thumbnails')}
                  >
                    {items.map((item, index) => (
                      <button
                        key={item.key}
                        type="button"
                        {...lightbox.getThumbProps({ index })}
                        aria-label={__('Image :number of :total: :alt', {
                          number: index + 1,
                          total: count,
                          alt: item.alt,
                        })}
                      >
                        <img src={item.url} alt="" loading="lazy" decoding="async" />
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </Portal>
      ) : null}
    </div>
  );
}
