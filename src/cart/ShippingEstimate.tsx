/**
 * The cart page's "Estimate shipping" disclosure.
 *
 * Mirrors the estimate in ecommerce-storefront-livewire's `Cart/Index`: a
 * native `<details>` holding the country, region and postcode, "Get
 * shipping rates", and the quoted rates as radio cards. The quote is a JSON
 * route (POST `cart.shipping-rates`): bad input comes back as a 422 with
 * field errors, and over the rate limit as a 429 whose toasts are shown
 * here. Choosing a rate posts it with the destination (POST `cart.shipping`),
 * so the totals pick it up and it carries into checkout.
 *
 * @since 1.0.0
 */

import {
  __,
  type StorefrontAddressFormat,
  type StorefrontCartEstimate,
  type StorefrontSelectOption,
  type StorefrontShippingQuote,
  type StorefrontShippingRate,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { Button, Icon, RadioGroup } from '@artisanpack-ui/react';
import { useState, type FormEvent, type ReactElement } from 'react';

import { useStorefrontRouter } from '../internal/storefrontRouter';
import { Field } from '../components/Field';
import { showResponseToasts } from '../toasts';
import { cartActionUrl, postJson } from './cartRoutes';

/**
 * Props for {@link ShippingEstimate}.
 *
 * @since 1.0.0
 */
export interface ShippingEstimateProps {
  estimate: StorefrontCartEstimate;
  countries: StorefrontSelectOption[];
  /** The cart page's URL; the quote and choice routes sit under it. */
  cartUrl: string;
  /** The `address-format` JSON route, for a country's regions; null keeps the format given. */
  formatUrl: string | null;
  /** The page's errors (`rate` from choosing a rate). */
  errors: Record<string, string>;
  /** Called with the quote's live-region message. */
  onAnnounce: (message: string) => void;
}

type EstimateErrors = Partial<Record<'country' | 'region' | 'postcode' | 'rate', string>>;

/**
 * The first message of each field in a 422 answer.
 *
 * @param body - The answer.
 * @returns The errors.
 */
function quoteErrors(body: unknown): EstimateErrors {
  const errors =
    null !== body && 'object' === typeof body ? (body as { errors?: unknown }).errors : null;
  const found: EstimateErrors = {};

  if (null === errors || 'object' !== typeof errors) {
    return found;
  }

  for (const key of ['country', 'region', 'postcode', 'rate'] as const) {
    const messages = (errors as Record<string, unknown>)[key];
    const first = Array.isArray(messages) ? messages[0] : messages;

    if ('string' === typeof first) {
      found[key] = first;
    }
  }

  return found;
}

/**
 * Fetches a country's address format.
 *
 * @param url - The `address-format` route.
 * @param country - The country code.
 * @returns The format, or null when the request fails.
 */
async function fetchFormat(url: string, country: string): Promise<StorefrontAddressFormat | null> {
  try {
    const target = new URL(url, window.location.href);

    target.searchParams.set('country', country);

    const response = await fetch(target.toString(), {
      headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
      credentials: 'same-origin',
    });

    return response.ok ? ((await response.json()) as StorefrontAddressFormat) : null;
  } catch {
    return null;
  }
}

/**
 * The shipping estimate.
 *
 * @since 1.0.0
 *
 * @param props - The saved estimate, the countries and the routes.
 * @returns The disclosure.
 */
export function ShippingEstimate({
  estimate,
  countries,
  cartUrl,
  formatUrl,
  errors,
  onAnnounce,
}: ShippingEstimateProps): ReactElement {
  const [country, setCountry] = useState(estimate.country);
  const [region, setRegion] = useState(estimate.region);
  const [postcode, setPostcode] = useState(estimate.postcode);
  const [format, setFormat] = useState<StorefrontAddressFormat>(estimate.format);
  const [rates, setRates] = useState<StorefrontShippingRate[] | null>(null);
  const [selectedRate, setSelectedRate] = useState<string | null>(estimate.selectedRate);
  const [fieldErrors, setFieldErrors] = useState<EstimateErrors>({});
  const [quoting, setQuoting] = useState(false);
  const visits = useStorefrontRouter();
  const rateError = fieldErrors.rate ?? errors.rate ?? null;

  const changeCountry = (next: string): void => {
    setCountry(next);
    setRegion('');

    if (null === formatUrl || '' === next) {
      return;
    }

    void fetchFormat(formatUrl, next).then((loaded) => {
      if (null !== loaded) {
        setFormat(loaded);
      }
    });
  };

  const quote = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setQuoting(true);

    const { status, body } = await postJson<StorefrontShippingQuote>(
      cartActionUrl(cartUrl, 'shipping-rates'),
      { country, region, postcode },
    );

    setQuoting(false);

    if (429 === status) {
      showResponseToasts(body);
      onAnnounce(body?.announcement ?? '');

      return;
    }

    if (422 === status) {
      setFieldErrors(quoteErrors(body));
      setRates(null);

      return;
    }

    setFieldErrors({});

    if (null === body) {
      return;
    }

    setRates(body.rates);
    onAnnounce(body.announcement);
  };

  const chooseRate = (rate: string): void => {
    setSelectedRate(rate);
    visits.post(
      cartActionUrl(cartUrl, 'shipping'),
      { country, region, postcode, rate },
      { preserveScroll: true, preserveState: true },
    );
  };

  return (
    <details
      className="ec-disclosure"
      {...(null !== rates ? { open: true } : {})}
      data-cart-estimate-disclosure=""
    >
      <summary className="ec-disclosure__summary">
        <Icon name="truck" aria-hidden="true" />
        <span id="ec-cart-estimate-heading">{__('Estimate shipping')}</span>
        <Icon name="chevron-down" className="ec-disclosure__chevron" aria-hidden="true" />
      </summary>

      <form
        onSubmit={(event) => void quote(event)}
        className="ec-disclosure__body ec-cart-estimate"
        aria-labelledby="ec-cart-estimate-heading"
        noValidate
        data-cart-estimate=""
      >
        <div className="ec-cart-estimate__fields">
          <Field
            control="select"
            id="ec-cart-estimate-country"
            name="country"
            label={__('Country')}
            options={countries}
            placeholder={__('Select a country')}
            autoComplete="shipping country"
            value={country}
            error={fieldErrors.country ?? null}
            onValueChange={changeCountry}
          />

          {format.regions.length > 0 ? (
            <Field
              control="select"
              id="ec-cart-estimate-region"
              name="region"
              label={__('Region')}
              options={format.regions}
              placeholder={__('Select one')}
              autoComplete="shipping address-level1"
              value={region}
              error={fieldErrors.region ?? null}
              onValueChange={setRegion}
            />
          ) : null}

          <Field
            id="ec-cart-estimate-postcode"
            name="postcode"
            label={format.postcodeLabel}
            autoComplete="shipping postal-code"
            maxLength={32}
            value={postcode}
            error={fieldErrors.postcode ?? null}
            onValueChange={setPostcode}
          />
        </div>

        <Button
          variant="outline"
          color="neutral"
          type="submit"
          disabled={quoting}
          data-cart-estimate-submit=""
        >
          {__('Get shipping rates')}
        </Button>

        {null !== rates && rates.length > 0 ? (
          <RadioGroup
            id="ec-cart-estimate-rate"
            label={__('Shipping option')}
            variant="cards"
            options={rates.map((rate) => ({
              value: rate.id,
              label: rate.label,
              meta: rate.amount.formatted ?? '',
            }))}
            value={selectedRate}
            error={rateError ?? undefined}
            onValueChange={(value) => chooseRate(String(value))}
            data-cart-estimate-rates=""
          />
        ) : (
          <>
            {null !== rates && 0 === rates.length ? (
              <p className="ec-cart-estimate__none" data-cart-estimate-none="">
                {__('No shipping options for this address.')}
              </p>
            ) : null}

            {null !== rateError ? (
              <p className="ec-cart-estimate__error" role="alert" data-cart-estimate-error="">
                {rateError}
              </p>
            ) : null}
          </>
        )}
      </form>
    </details>
  );
}
