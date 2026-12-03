/**
 * Downloads and license keys.
 *
 * Mirrors ecommerce-storefront-livewire's `account/downloads`: the lead
 * line, then two Cards. Files: a divided List, each row a file (or play)
 * icon tile, the file's name, then its product, version, downloads left,
 * expiry and order (or why it can't be downloaded), with an outline
 * "Download" or "Play" (opens in a new tab) at the end, or an "Expired" /
 * "No downloads left" Badge. License keys: each key's product and tier with
 * a state Badge, then the key in the design-system Clipboard field, and the
 * activations. No files and no keys is the EmptyState in a Card.
 *
 * The file links are plain links to the signed `downloads.file` and
 * `downloads.stream` routes, never Inertia visits. "Download" posts to
 * `linkUrl` for a freshly signed link when clicked, so a page left open
 * past the link's lifetime still works; its href is the fallback.
 *
 * @since 1.0.0
 */

import {
  __,
  trans_choice,
  type AccountDownloadsProps,
  type StorefrontAccountDownload,
  type StorefrontPagination,
} from '@artisanpack-ui/ecommerce-storefront-core';
import {
  Alert,
  Badge,
  Button,
  Card,
  Clipboard,
  Icon,
  List,
  ListItem,
  Pagination,
} from '@artisanpack-ui/react';
import { router, usePage } from '@inertiajs/react';
import { Fragment, type MouseEvent, type ReactElement, type ReactNode } from 'react';

import { EmptyState } from '../components/EmptyState';
import { cx } from '../internal/classes';
import { visitWithQuery } from '../product/support';

/**
 * Props for {@link AccountDownloads}.
 *
 * @since 1.0.0
 */
export type AccountDownloadsViewProps = Omit<AccountDownloadsProps, 'shell'>;

/**
 * A list's pager, paging with its own query key.
 *
 * @param props - The pagination, the query key, the current URL and a data attribute.
 * @returns The pager.
 */
function ListPagination({
  pagination,
  pageName,
  url,
  dataAttribute,
}: {
  pagination: StorefrontPagination;
  pageName: 'downloads' | 'licenses';
  url: string;
  dataAttribute: string;
}): ReactElement {
  return (
    <Pagination
      page={pagination.currentPage}
      pageCount={pagination.lastPage}
      total={pagination.total}
      perPage={pagination.perPage}
      onPageChange={(page) =>
        visitWithQuery(url, { [pageName]: 1 === page ? null : page }, [pageName])
      }
      {...{ [dataAttribute]: '' }}
    />
  );
}

/**
 * What a file row says under its name.
 *
 * @param row - The file.
 * @returns The facts, separated by middots.
 */
function downloadFacts(row: StorefrontAccountDownload): ReactNode {
  if ('expired' === row.state) {
    return (
      <span data-account-download-reason="expired">
        {null === row.expires
          ? __('This download has expired.')
          : __('This download expired on :date.', { date: row.expires })}
      </span>
    );
  }

  if ('exhausted' === row.state) {
    return (
      <span data-account-download-reason="exhausted">
        {__("You've used all the downloads for this file.")}
      </span>
    );
  }

  const facts = [
    row.streaming ? __('Streaming') : null,
    !row.streaming && null !== row.version
      ? __('Version :version', { version: row.version })
      : null,
    row.streaming
      ? null
      : null === row.remaining
        ? __('Unlimited downloads')
        : trans_choice(':count download left|:count downloads left', row.remaining, {
            count: row.remaining,
          }),
    null !== row.expires ? __('Available until :date', { date: row.expires }) : null,
    null !== row.order ? __('Order :number', { number: row.order }) : null,
  ].filter((fact): fact is string => null !== fact);

  return facts.map((fact, index) => (
    <Fragment key={fact}>
      {index > 0 ? (
        <>
          <span aria-hidden="true"> &middot; </span>
          <span className="apui-sr-only">, </span>
        </>
      ) : null}
      {fact}
    </Fragment>
  ));
}

/**
 * The downloads page's body.
 *
 * @since 1.0.0
 *
 * @param props - The files, the license keys and the catalog link.
 * @returns The downloads.
 */
export function AccountDownloads({
  downloads,
  licenses,
  failed,
  catalogUrl,
}: AccountDownloadsViewProps): ReactElement {
  const { url } = usePage();
  const hasFiles = downloads.items.length > 0;
  const hasLicenses = licenses.items.length > 0;

  const download = (event: MouseEvent, row: StorefrontAccountDownload): void => {
    // A modified or middle click keeps the browser's own handling (a new
    // tab or window) on the plain signed link.
    if (
      null === row.linkUrl ||
      0 !== event.button ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    event.preventDefault();
    router.post(row.linkUrl, {}, { preserveScroll: true });
  };

  return (
    <div className="ec-downloads" data-account-downloads="">
      <p className="ec-downloads__lead">{__('Files and license keys from your orders.')}</p>

      {failed ? (
        <Alert
          color="warning"
          icon="circle-alert"
          title={__("Your downloads couldn't be loaded")}
          description={__('Try again in a moment.')}
          data-account-downloads-failed=""
        />
      ) : null}

      {!failed && !hasFiles && !hasLicenses ? (
        <EmptyState
          card
          icon="download"
          title={__('No downloads yet')}
          description={__('Files and license keys from your orders will appear here.')}
          data-account-no-downloads=""
        >
          {null !== catalogUrl ? (
            <Button href={catalogUrl} color="primary">
              {__('Start shopping')}
            </Button>
          ) : null}
        </EmptyState>
      ) : null}

      {hasFiles ? (
        <Card
          className="ec-order-card ec-order-card--flush"
          role="region"
          aria-labelledby="ec-account-files"
          data-account-files=""
        >
          <h2 id="ec-account-files" className="ec-order-card__title ec-downloads__card-title">
            {__('Files')}
          </h2>

          <List variant="divided" className="ec-downloads__files">
            {downloads.items.map((row) => {
              // Two products can ship files with the same name, so the product goes along with it.
              const product = row.product !== row.file ? row.product : null;
              const name = null === product ? row.file : `${row.file} (${product})`;

              return (
                <ListItem
                  key={row.id}
                  className="ec-downloads__file"
                  data-account-download={row.id}
                  data-state={row.state}
                  leading={
                    <Icon
                      name={row.streaming ? 'play' : 'file-text'}
                      variant="tile"
                      color="neutral"
                    />
                  }
                  title={<span className="ec-downloads__name">{row.file}</span>}
                  description={
                    <>
                      {null !== product ? (
                        <>
                          <span data-account-download-product="">{product}</span>
                          <span aria-hidden="true"> &middot; </span>
                          <span className="apui-sr-only">, </span>
                        </>
                      ) : null}
                      {downloadFacts(row)}
                    </>
                  }
                  trailing={
                    null !== row.url ? (
                      row.streaming ? (
                        <Button
                          variant="outline"
                          color="neutral"
                          size="sm"
                          leadingIcon="external-link"
                          href={row.url}
                          target="_blank"
                          rel="noopener"
                          aria-label={__('Play :file (opens in a new tab)', { file: name })}
                          data-account-download-play=""
                        >
                          {__('Play')}
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          color="neutral"
                          size="sm"
                          leadingIcon="download"
                          href={row.url}
                          onClick={(event) => download(event, row)}
                          aria-label={__('Download :file', { file: name })}
                          data-account-download-button=""
                        >
                          {__('Download')}
                        </Button>
                      )
                    ) : 'expired' === row.state ? (
                      <Badge color="neutral" size="sm" data-account-download-badge="expired">
                        {__('Expired')}
                      </Badge>
                    ) : 'exhausted' === row.state ? (
                      <Badge color="neutral" size="sm" data-account-download-badge="exhausted">
                        {__('No downloads left')}
                      </Badge>
                    ) : undefined
                  }
                />
              );
            })}
          </List>

          {null !== downloads.pagination && downloads.pagination.lastPage > 1 ? (
            <div className="ec-downloads__pagination">
              <ListPagination
                pagination={downloads.pagination}
                pageName="downloads"
                url={url}
                dataAttribute="data-account-downloads-pagination"
              />
            </div>
          ) : null}
        </Card>
      ) : null}

      {hasLicenses ? (
        <Card
          className="ec-order-card"
          role="region"
          aria-labelledby="ec-account-licences"
          data-account-licences=""
        >
          <h2 id="ec-account-licences" className="ec-order-card__title">
            {__('License keys')}
          </h2>

          <ul className="ec-downloads__licences">
            {licenses.items.map((row) => (
              <li
                key={row.id}
                className="ec-downloads__licence"
                data-account-licence={row.id}
                data-state={row.state}
              >
                <div className="ec-downloads__licence-head">
                  <h3
                    id={`ec-account-licence-${row.id}`}
                    className={cx(
                      'ec-downloads__licence-name',
                      'active' !== row.state && 'ec-downloads__licence-name--inactive',
                    )}
                  >
                    {row.product}
                    {null !== row.variant ? (
                      <>
                        <span aria-hidden="true"> &middot; </span>
                        <span className="apui-sr-only">, </span>
                        {row.variant}
                      </>
                    ) : null}
                  </h3>

                  {'revoked' === row.state ? (
                    <Badge color="error" size="sm" data-account-licence-badge="revoked">
                      {__('Revoked')}
                    </Badge>
                  ) : 'expired' === row.state ? (
                    <Badge color="neutral" size="sm" data-account-licence-badge="expired">
                      {__('Expired')}
                    </Badge>
                  ) : (
                    <Badge color="success" size="sm" data-account-licence-badge="active">
                      {null === row.expires
                        ? __('Active')
                        : __('Valid until :date', { date: row.expires })}
                    </Badge>
                  )}
                </div>

                {'revoked' === row.state ? (
                  <p className="ec-downloads__licence-note" data-account-licence-reason="revoked">
                    {__('This license key has been revoked.')}
                  </p>
                ) : 'expired' === row.state ? (
                  <p className="ec-downloads__licence-note" data-account-licence-reason="expired">
                    {null === row.expires
                      ? __('This license key has expired.')
                      : __('This license key expired on :date.', { date: row.expires })}
                  </p>
                ) : (
                  // The group names the Copy button after its license.
                  <div role="group" aria-labelledby={`ec-account-licence-${row.id}`}>
                    <Clipboard
                      variant="field"
                      size="md"
                      value={row.key}
                      className="ec-downloads__key"
                      data-account-licence-key=""
                      data-account-licence-copy=""
                    />
                  </div>
                )}

                {'revoked' !== row.state ? (
                  <p className="ec-downloads__licence-note" data-account-licence-activations="">
                    {null === row.limit
                      ? trans_choice(':count activation|:count activations', row.activations, {
                          count: row.activations,
                        })
                      : trans_choice(
                          ':count of :limit activation used|:count of :limit activations used',
                          row.limit,
                          { count: row.activations, limit: row.limit },
                        )}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>

          {null !== licenses.pagination && licenses.pagination.lastPage > 1 ? (
            <ListPagination
              pagination={licenses.pagination}
              pageName="licenses"
              url={url}
              dataAttribute="data-account-licences-pagination"
            />
          ) : null}
        </Card>
      ) : null}
    </div>
  );
}
