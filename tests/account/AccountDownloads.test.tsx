import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { router } from '../../.storybook/inertia';
import { downloadsProps } from '../../fixtures';
import { AccountDownloads } from '../../src';
import { renderWithPage } from '../support/render';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('AccountDownloads', () => {
  it('lists each file with what it can do', () => {
    renderWithPage(<AccountDownloads {...downloadsProps()} />);

    const files = screen.getByRole('region', { name: 'Files' });
    const row = (id: number) =>
      files.querySelector(`[data-account-download="${id}"]`) as HTMLElement;

    expect(row(11)).toHaveTextContent(
      'Field guide (PDF)Field guide · , Version 2.1 · , 3 downloads left · , Available until April 4, 2026 · , Order NW-1042',
    );
    expect(
      within(row(11)).getByRole('link', { name: 'Download Field guide (PDF) (Field guide)' }),
    ).toHaveAttribute('href', 'https://shop.test/account/downloads/11?signature=abc');

    expect(row(12)).toHaveTextContent('Streaming');
    expect(
      within(row(12)).getByRole('link', { name: 'Play Morning ritual (opens in a new tab)' }),
    ).toHaveAttribute('target', '_blank');

    expect(row(13)).toHaveTextContent('This download expired on January 2, 2026.');
    expect(row(13).querySelector('[data-account-download-badge="expired"]')).toBeInTheDocument();
    expect(within(row(13)).queryByRole('link')).toBeNull();

    expect(row(14)).toHaveTextContent("You've used all the downloads for this file.");
    expect(row(14).querySelector('[data-account-download-badge="exhausted"]')).toBeInTheDocument();
  });

  it('asks for a freshly signed link when Download is clicked', async () => {
    const post = vi.spyOn(router, 'post');
    renderWithPage(<AccountDownloads {...downloadsProps()} />);

    await userEvent.click(screen.getByRole('link', { name: /^Download Field guide/ }));

    expect(post).toHaveBeenCalledWith(
      'https://shop.test/account/downloads/11/link',
      {},
      expect.objectContaining({ preserveScroll: true }),
    );
  });

  it('leaves a modified or middle click to the browser', () => {
    const post = vi.spyOn(router, 'post');
    renderWithPage(<AccountDownloads {...downloadsProps()} />);

    const link = screen.getByRole('link', { name: /^Download Field guide/ });

    for (const init of [
      { ctrlKey: true },
      { metaKey: true },
      { shiftKey: true },
      { altKey: true },
      { button: 1 },
    ]) {
      const event = new MouseEvent('click', { bubbles: true, cancelable: true, ...init });

      link.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(false);
    }

    expect(post).not.toHaveBeenCalled();
  });

  it('shows each license key with its state and activations', () => {
    renderWithPage(<AccountDownloads {...downloadsProps()} />);

    const keys = screen.getByRole('region', { name: 'License keys' });
    const key = (id: number) => keys.querySelector(`[data-account-licence="${id}"]`) as HTMLElement;

    expect(key(21)).toHaveTextContent('Planner app · , Team');
    expect(key(21).querySelector('[data-account-licence-badge="active"]')).toHaveTextContent(
      'Valid until March 4, 2027',
    );
    expect(within(key(21)).getByRole('group', { name: /^Planner app.*Team$/ })).toBeInTheDocument();
    expect(key(21)).toHaveTextContent('2 of 5 activations used');

    expect(key(22)).toHaveTextContent('This license key expired on January 1, 2026.');
    expect(key(22)).toHaveTextContent('1 activation');

    expect(key(23)).toHaveTextContent('This license key has been revoked.');
    expect(key(23).querySelector('[data-account-licence-activations]')).toBeNull();
  });

  it('says there is nothing to download yet', () => {
    renderWithPage(
      <AccountDownloads
        {...downloadsProps({
          downloads: { items: [], pagination: null },
          licenses: { items: [], pagination: null },
        })}
      />,
    );

    expect(document.querySelector('[data-account-no-downloads]')).toHaveTextContent(
      'No downloads yet',
    );
    expect(screen.queryByRole('region', { name: 'Files' })).toBeNull();
  });

  it('warns when the downloads failed to load', () => {
    renderWithPage(
      <AccountDownloads
        {...downloadsProps({
          downloads: { items: [], pagination: null },
          licenses: { items: [], pagination: null },
          failed: true,
        })}
      />,
    );

    expect(document.querySelector('[data-account-downloads-failed]')).toBeInTheDocument();
    expect(document.querySelector('[data-account-no-downloads]')).toBeNull();
  });

  it('pages the files with their own query key', async () => {
    const get = vi.spyOn(router, 'get');
    const props = downloadsProps();

    renderWithPage(
      <AccountDownloads
        {...props}
        downloads={{
          ...props.downloads,
          pagination: {
            currentPage: 1,
            lastPage: 2,
            perPage: 20,
            total: 24,
            from: 1,
            to: 20,
            prevUrl: null,
            nextUrl: null,
          },
        }}
      />,
      { url: '/account/downloads' },
    );

    const pager = document.querySelector('[data-account-downloads-pagination]') as HTMLElement;

    await userEvent.click(within(pager).getByRole('button', { name: /2/ }));

    expect(get).toHaveBeenCalledWith('/account/downloads?downloads=2', {}, expect.anything());
  });
});
