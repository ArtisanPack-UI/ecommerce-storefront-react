/**
 * The `options` purchase form: a product type's storefront options.
 *
 * Mirrors ecommerce-storefront-livewire's `livewire/product/forms/options`:
 * one field per visible option (text, textarea, number, quantity, select,
 * radio or choice cards, swatches, checkbox, or an info row), a character
 * count for limited text, and the engine's quote when the form shows one.
 * A reactive form posts its options to `optionsUrl` on each change and
 * redraws from the answer (which fields show, what's disabled, the quote).
 *
 * @since 1.0.0
 */

import {
  __,
  type StorefrontChoiceCardOption,
  type StorefrontOptionField,
  type StorefrontOptionsFormProps,
  type StorefrontPurchaseFormRedraw,
  type StorefrontSwatchOption,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { Icon, RadioGroup } from '@artisanpack-ui/react';
import { useEffect, useRef, useState, type ReactElement } from 'react';

import { ChoiceCards } from '../../components/ChoiceCards';
import { Field } from '../../components/Field';
import { Quantity } from '../../components/Quantity';
import { Swatches } from '../../components/Swatches';
import { AddToCart } from '../AddToCart';
import { PURCHASE_ERROR_BAG, requestJson, useErrorBag, useStorefrontPost } from '../support';

/**
 * Reads a value by its dot-notation field name, from flat or nested values.
 *
 * @since 1.0.0
 *
 * @param values - The values.
 * @param name - The field name, such as `engraving.text`.
 * @returns The value, or undefined.
 */
export function optionValue(values: Record<string, unknown>, name: string): unknown {
  if (name in values) {
    return values[name];
  }

  let current: unknown = values;

  for (const segment of name.split('.')) {
    if (null === current || 'object' !== typeof current) {
      return undefined;
    }

    current = (current as Record<string, unknown>)[segment];
  }

  return current;
}

/**
 * Sets a value by its dot-notation field name, nesting as Laravel reads
 * `options.{name}`.
 *
 * @since 1.0.0
 *
 * @param values - The nested values.
 * @param name - The field name.
 * @param value - The value.
 * @returns A copy with the value set.
 */
export function withOptionValue(
  values: Record<string, unknown>,
  name: string,
  value: unknown,
): Record<string, unknown> {
  const segments = name.split('.');
  const copy: Record<string, unknown> = { ...values };
  let target = copy;

  segments.forEach((segment, index) => {
    if (index === segments.length - 1) {
      target[segment] = value;

      return;
    }

    const next = target[segment];
    const child: Record<string, unknown> =
      null !== next && 'object' === typeof next ? { ...(next as Record<string, unknown>) } : {};

    target[segment] = child;
    target = child;
  });

  return copy;
}

/**
 * Nests flat dot-notation values.
 *
 * @param values - Flat or nested values.
 * @returns Nested values.
 */
function nested(values: Record<string, unknown>): Record<string, unknown> {
  return Object.entries(values).reduce<Record<string, unknown>>(
    (result, [name, value]) => withOptionValue(result, name, value),
    {},
  );
}

/**
 * Counts code points, as the server's character limit does.
 *
 * @param value - The text.
 * @returns The length.
 */
function codePoints(value: unknown): number {
  return [...String(value ?? '')].length;
}

/**
 * A swatch field's color or image.
 *
 * @param swatch - A hex color or an image URL.
 * @returns The swatch option's `color` and `image`.
 */
function swatchLook(swatch: string | null): Pick<StorefrontSwatchOption, 'color' | 'image'> {
  const color = null !== swatch && /^#[0-9a-f]{3,8}$/i.test(swatch) ? swatch : null;

  return { color, image: null === color ? swatch : null };
}

/**
 * The options purchase form.
 *
 * @since 1.0.0
 *
 * @param props - The form's props.
 * @returns The form.
 */
export function OptionsForm(props: StorefrontOptionsFormProps): ReactElement {
  const formId = `ec-product-${props.productId}`;
  const [form, setForm] = useState(props);
  const [source, setSource] = useState(props);
  const [values, setValues] = useState<Record<string, unknown>>(() => nested(props.values));
  const [quantity, setQuantity] = useState<number | null>(props.quantity);
  const [refreshing, setRefreshing] = useState(false);
  const errors = useErrorBag(PURCHASE_ERROR_BAG);
  const { post, processing } = useStorefrontPost(PURCHASE_ERROR_BAG);
  const pending = useRef<AbortController | null>(null);
  // The latest values, and the fields edited while a redraw was on its way:
  // its answer must not put back what the shopper typed meanwhile.
  const latestValues = useRef(values);
  const editedDuringRedraw = useRef(new Set<string>());

  useEffect(() => {
    latestValues.current = values;
  }, [values]);

  // New props from the page replace a redraw and the values typed so far.
  if (source !== props) {
    setSource(props);
    setForm(props);
    setValues(nested(props.values));
  }

  const redraw = async (next: Record<string, unknown>): Promise<void> => {
    if (!form.reactive) {
      return;
    }

    pending.current?.abort();

    const controller = new AbortController();

    pending.current = controller;
    editedDuringRedraw.current = new Set();
    setRefreshing(true);

    const answer = await requestJson<StorefrontPurchaseFormRedraw>(
      form.optionsUrl,
      { options: next },
      controller.signal,
    );

    if (pending.current !== controller) {
      return;
    }

    setRefreshing(false);

    if (null !== answer) {
      const redrawn = answer.props as StorefrontOptionsFormProps;

      let merged = nested(redrawn.values);

      for (const name of editedDuringRedraw.current) {
        merged = withOptionValue(merged, name, optionValue(latestValues.current, name));
      }

      // A redraw never brings back a stepper the form was given without (an
      // Add to Cart block that hides it).
      setForm({ ...redrawn, showQuantity: props.showQuantity && redrawn.showQuantity });
      setValues(merged);
    }

    pending.current = null;
    editedDuringRedraw.current = new Set();
  };

  const change = (name: string, value: unknown, refresh = true): Record<string, unknown> => {
    const next = withOptionValue(latestValues.current, name, value);

    if (null !== pending.current) {
      editedDuringRedraw.current.add(name);
    }

    latestValues.current = next;
    setValues(next);

    if (refresh) {
      void redraw(next);
    }

    return next;
  };

  const renderField = (field: StorefrontOptionField): ReactElement | null => {
    const key = `options.${field.name}`;
    const error = errors[key] ?? null;
    const value = optionValue(values, field.name);
    const countId = null === field.maxLength ? undefined : `${field.id}-count`;

    switch (field.type) {
      case 'info': {
        const items = field.meta.items;

        return (
          <div className="ec-option-info">
            <p className="ec-option-info__label">{field.label}</p>
            {Array.isArray(items) ? (
              <ul role="list" className="ec-option-info__list">
                {items.map((item: { quantity?: number; name?: string }, index) => (
                  <li key={index}>
                    {__(':quantity × :name', {
                      quantity: Number(item.quantity ?? 1),
                      name: String(item.name ?? ''),
                    })}
                  </li>
                ))}
              </ul>
            ) : null}
            {null !== field.help ? <p className="ec-option-info__help">{field.help}</p> : null}
          </div>
        );
      }

      case 'quantity':
        return (
          <Quantity
            id={field.id}
            label={field.label}
            min={0}
            itemName={field.label}
            required={field.required}
            value={null === value || undefined === value || '' === value ? null : Number(value)}
            onValueChange={(next) => change(field.name, next)}
            error={error}
          />
        );

      case 'textarea':
        return (
          <Field
            control="textarea"
            id={field.id}
            label={field.label}
            hint={field.help}
            errorKey={key}
            value={String(value ?? '')}
            required={field.required}
            error={error}
            attributes={undefined === countId ? {} : { 'aria-describedby': countId }}
            onValueChange={(next) => change(field.name, limit(next, field.maxLength), false)}
            onBlur={() => void redraw(values)}
          />
        );

      case 'select':
        return (
          <Field
            control="select"
            id={field.id}
            label={field.label}
            hint={field.help}
            errorKey={key}
            options={field.options.map((option) => ({
              value: option.value,
              label: [
                null === option.delta
                  ? option.label
                  : __(':choice · :delta', { choice: option.label, delta: option.delta }),
                null === option.reason ? null : __('(:reason)', { reason: option.reason }),
              ]
                .filter((part): part is string => null !== part)
                .join(' '),
              ...(option.disabled ? { disabled: true as const } : {}),
            }))}
            placeholder={__('Choose…')}
            value={String(value ?? '')}
            required={field.required}
            error={error}
            onValueChange={(next) => change(field.name, next)}
          />
        );

      case 'radio':
        return field.cards ? (
          <ChoiceCards
            name={field.id}
            idPrefix={field.id}
            legend={field.label}
            hint={field.help}
            options={field.options.map((option): StorefrontChoiceCardOption => ({
              value: option.value,
              label: option.label,
              hint: option.hint,
              meta: option.delta,
              image: option.image,
              selected: String(value ?? '') === option.value,
              disabled: option.disabled,
              reason: option.reason,
            }))}
            required={field.required}
            error={error}
            onValueChange={(next) => change(field.name, next)}
          />
        ) : (
          <RadioGroup
            id={field.id}
            label={field.label}
            hint={field.help ?? undefined}
            options={field.options.map((option) => ({
              value: option.value,
              label: option.label,
              ...(null !== (option.reason ?? option.hint)
                ? { description: option.reason ?? option.hint }
                : {}),
              ...(null !== option.delta ? { meta: option.delta } : {}),
              disabled: option.disabled,
            }))}
            required={field.required}
            value={undefined === value || null === value ? null : String(value)}
            error={error ?? undefined}
            onValueChange={(next) => change(field.name, String(next))}
          />
        );

      case 'swatch':
        return (
          <>
            <Swatches
              name={field.id}
              idPrefix={field.id}
              legend={field.label}
              options={field.options.map((option): StorefrontSwatchOption => ({
                value: option.value,
                label: option.label,
                ...swatchLook(option.swatch),
                count: null,
                meta: option.delta,
                selected: String(value ?? '') === option.value,
                disabled: option.disabled,
                soldOut: false,
                reason: option.reason ?? option.hint,
              }))}
              required={field.required}
              error={error}
              describedBy={null === field.help ? undefined : `${field.id}-help`}
              onValueChange={(next) => change(field.name, next)}
            />
            {null !== field.help ? (
              <p id={`${field.id}-help`} className="ec-option-field__help">
                {field.help}
              </p>
            ) : null}
          </>
        );

      case 'checkbox':
        return (
          <Field
            control="checkbox"
            id={field.id}
            label={field.label}
            hint={field.help}
            errorKey={key}
            checked={true === value || '1' === value || 1 === value}
            required={field.required}
            error={error}
            onCheckedChange={(next) => change(field.name, next)}
          />
        );

      default:
        return (
          <Field
            id={field.id}
            label={field.label}
            hint={field.help}
            type={'number' === field.type ? 'number' : 'text'}
            errorKey={key}
            value={String(value ?? '')}
            required={field.required}
            error={error}
            attributes={undefined === countId ? {} : { 'aria-describedby': countId }}
            onValueChange={(next) => change(field.name, limit(next, field.maxLength), false)}
            onBlur={() => void redraw(values)}
          />
        );
    }
  };

  return (
    <div className="ec-purchase-form" data-purchase-form="options">
      {form.fields.map((field) => (
        <div key={field.id} className="ec-option-field" data-option-field={field.name}>
          {renderField(field)}

          {null !== field.maxLength ? (
            <p id={`${field.id}-count`} className="ec-option-field__count" data-character-count="">
              {__(':count of :max characters', {
                count: Math.min(codePoints(optionValue(values, field.name)), field.maxLength),
                max: field.maxLength,
              })}
            </p>
          ) : null}
        </div>
      ))}

      {form.showsQuote ? (
        <p className="ec-option-price" data-quoted-price="">
          <span role="status" aria-live="polite" aria-atomic="true" data-quoted-price-value="">
            {null !== form.quotedPrice ? (
              <>
                <strong className="ec-option-price__amount">
                  <bdi>{form.quotedPrice}</bdi>
                </strong>{' '}
                {__('including options')}
              </>
            ) : null}
          </span>
          {refreshing ? (
            <span className="ec-option-price__loading" data-quoted-price-loading="">
              {__('Updating price…')}
            </span>
          ) : null}
        </p>
      ) : null}

      {undefined !== errors.options ? (
        <p id={`${formId}-options-error`} className="ec-purchase-form__error" data-form-error="">
          <Icon name="circle-alert" aria-hidden="true" />
          {errors.options}
        </p>
      ) : null}

      <AddToCart
        form={form}
        formId={formId}
        quantity={quantity}
        onQuantityChange={setQuantity}
        onAdd={() => post(form.addUrl, { quantity, options: values })}
        processing={processing}
        showQuantity={form.showQuantity && !form.separately}
      />
    </div>
  );
}

/**
 * Cuts text to a character limit, counted in code points.
 *
 * @param value - The text.
 * @param max - The limit, or null.
 * @returns The text, at most `max` characters long.
 */
function limit(value: string, max: number | null): string {
  if (null === max) {
    return value;
  }

  const characters = [...value];

  return characters.length > max ? characters.slice(0, max).join('') : value;
}
