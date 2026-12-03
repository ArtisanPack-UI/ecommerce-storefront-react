import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { galleryItems } from '../../fixtures';
import { GALLERY_SHOW_EVENT, Gallery } from '../../src';

const visible = (container: HTMLElement) =>
  [...container.querySelectorAll<HTMLImageElement>('.ec-gallery__image')].filter(
    (image) => 'none' !== image.style.display,
  );

describe('Gallery', () => {
  it('is a labelled gallery region with one image shown', () => {
    const { container } = render(<Gallery items={galleryItems} name="Linen shirt" />);
    const region = screen.getByRole('region', { name: 'Linen shirt images' });

    expect(region).toHaveAttribute('aria-roledescription', 'gallery');
    expect(visible(container)).toHaveLength(1);
    expect(visible(container)[0]).toHaveAttribute('alt', 'Front');
    expect(container.querySelector('[data-gallery-counter]')).toHaveTextContent('1 / 3');
  });

  it('shows a thumbnail and announces it', async () => {
    const { container } = render(<Gallery items={galleryItems} name="Linen shirt" />);
    const second = screen.getByRole('button', { name: 'Image 2 of 3: Back' });

    await userEvent.click(second);

    expect(second).toHaveAttribute('aria-current', 'true');
    expect(visible(container)[0]).toHaveAttribute('alt', 'Back');
    expect(container.querySelector('[data-gallery-announcement]')).toHaveTextContent(
      'Image 2 of 3: Back',
    );
    expect(screen.getByRole('button', { name: 'Zoom image: Back' })).toBeInTheDocument();
  });

  it('opens the lightbox from the zoom button', async () => {
    render(<Gallery items={galleryItems} name="Linen shirt" />);

    await userEvent.click(screen.getByRole('button', { name: 'Zoom image: Front' }));

    expect(await screen.findByRole('dialog')).toHaveTextContent('1 / 3 · Linen shirt');
  });

  it('brings up an image from a variant event in its scope', () => {
    const { container } = render(
      <Gallery items={galleryItems} name="Linen shirt" scope="product-1" />,
    );

    act(() => {
      window.dispatchEvent(
        new CustomEvent(GALLERY_SHOW_EVENT, {
          detail: { url: galleryItems[2]!.url, scope: 'other' },
        }),
      );
    });
    expect(visible(container)[0]).toHaveAttribute('alt', 'Front');

    act(() => {
      window.dispatchEvent(
        new CustomEvent(GALLERY_SHOW_EVENT, {
          detail: { url: galleryItems[2]!.full, scope: 'product-1' },
        }),
      );
    });
    expect(visible(container)[0]).toHaveAttribute('alt', 'Detail');
  });

  it('draws one image without thumbnails, counter or zoom', () => {
    const { container } = render(
      <Gallery
        items={galleryItems.slice(0, 1)}
        name="Linen shirt"
        zoom={false}
        thumbnails="none"
      />,
    );

    expect(container.querySelector('.ec-gallery__thumbnails')).toBeNull();
    expect(container.querySelector('[data-gallery-counter]')).toBeNull();
    expect(container.querySelector('[data-gallery-zoom]')).toBeNull();
  });

  it('says there is no image', () => {
    const { container } = render(<Gallery items={[]} name="Linen shirt" />);

    expect(container.firstElementChild).toHaveAttribute('data-gallery', 'empty');
    expect(container).toHaveTextContent('No image available');
  });
});
