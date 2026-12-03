/**
 * The profile and notification preferences.
 *
 * Mirrors ecommerce-storefront-livewire's `account/profile`: three Cards.
 * Your details: first and last name, the optional phone, the news-and-offers
 * consent, and "Save details" in the footer. Email and password: the
 * sign-in address and outline links to the host's screens. Notifications: a
 * Toggle per category for each channel (the always-sent one locked on, news
 * and offers off until the shopper agrees above), and "Save notification
 * preferences" in the footer.
 *
 * "Save details" PATCHes all four fields to `updateUrl`; the preferences
 * PATCH `{ preferences }` to `preferencesUrl`. Both redirect back with a
 * toast. The forms keep the shopper's input across a failed save; a save
 * that worked keeps what was saved, and takes the preferences the server
 * sends back (withdrawing consent switches news and offers off).
 *
 * @since 1.0.0
 */

import {
  __,
  type AccountProfileProps,
  type StorefrontAccountProfile,
} from '@artisanpack-ui/ecommerce-storefront-core';
import { Button, Card, Toggle } from '@artisanpack-ui/react';
import { router } from '@inertiajs/react';
import { useState, type FormEvent, type ReactElement } from 'react';

import { Field } from '../components/Field';
import { cx } from '../internal/classes';
import { ErrorSummary } from '../internal/ErrorSummary';
import { useFieldIds } from '../internal/fieldIds';
import { usePageErrors } from '../useStorefront';

/**
 * Props for {@link AccountProfile}.
 *
 * @since 1.0.0
 */
export type AccountProfileViewProps = Omit<AccountProfileProps, 'shell'>;

/**
 * The profile page's body.
 *
 * @since 1.0.0
 *
 * @param props - The profile, the preferences and where they save.
 * @returns The profile.
 */
export function AccountProfile({
  profile,
  preferences,
  email,
  consented,
  channels,
  categories,
  profileUrl,
  passwordUrl,
  updateUrl,
  preferencesUrl,
}: AccountProfileViewProps): ReactElement {
  const errors = usePageErrors();
  const fieldIds = useFieldIds('ec-account-profile', {
    first_name: 'first-name',
    last_name: 'last-name',
    phone: 'phone',
    accepts_marketing: 'marketing',
  });
  const [details, setDetails] = useState<StorefrontAccountProfile>(profile);
  const [switches, setSwitches] = useState(preferences);
  const [savingDetails, setSavingDetails] = useState(false);
  const [savingPreferences, setSavingPreferences] = useState(false);
  const [submission, setSubmission] = useState(0);

  const detailErrors = Object.fromEntries(
    Object.entries(errors).filter(([key]) => key in fieldIds),
  );
  const channelKeys = Object.keys(channels);

  const saveDetails = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();

    if (null === updateUrl) {
      return;
    }

    router.patch(
      updateUrl,
      { ...details },
      {
        preserveScroll: true,
        onStart: () => setSavingDetails(true),
        // Withdrawing consent switches news and offers off on every channel.
        onSuccess: (page) => {
          const saved = (page.props as Partial<AccountProfileViewProps>).preferences;

          if (undefined !== saved) {
            setSwitches(saved);
          }
        },
        onFinish: () => {
          setSavingDetails(false);
          setSubmission((count) => count + 1);
        },
      },
    );
  };

  const savePreferences = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();

    if (null === preferencesUrl) {
      return;
    }

    router.patch(
      preferencesUrl,
      { preferences: switches },
      {
        preserveScroll: true,
        onStart: () => setSavingPreferences(true),
        onFinish: () => setSavingPreferences(false),
      },
    );
  };

  const setSwitch = (channel: string, category: string, on: boolean): void => {
    setSwitches((current) => ({
      ...current,
      [channel]: { ...(current[channel] ?? {}), [category]: on },
    }));
  };

  const text = (field: 'first_name' | 'last_name' | 'phone') => ({
    id: fieldIds[field],
    name: field,
    value: details[field],
    error: errors[field] ?? null,
    onValueChange: (value: string) => setDetails((current) => ({ ...current, [field]: value })),
  });

  return (
    <div className="ec-profile" data-account-profile="">
      <form onSubmit={saveDetails} noValidate data-account-profile-form="">
        <Card
          className="ec-order-card ec-profile__card"
          role="region"
          aria-labelledby="ec-account-profile-details"
          footer={
            <div className="ec-profile__footer">
              <Button
                type="submit"
                color="primary"
                disabled={savingDetails || null === updateUrl}
                data-account-profile-save=""
              >
                {__('Save details')}
              </Button>
            </div>
          }
        >
          <h2 id="ec-account-profile-details" className="ec-order-card__title">
            {__('Your details')}
          </h2>

          <ErrorSummary
            id="ec-account-profile"
            errors={detailErrors}
            fieldIds={fieldIds}
            submission={submission}
          />

          <div className="ec-profile__fields">
            <Field {...text('first_name')} label={__('First name')} autoComplete="given-name" />
            <Field {...text('last_name')} label={__('Last name')} autoComplete="family-name" />

            <div className="ec-profile__phone">
              <Field
                {...text('phone')}
                type="tel"
                optional
                label={__('Phone')}
                autoComplete="tel"
              />
            </div>
          </div>

          <Field
            id={fieldIds.accepts_marketing}
            name="accepts_marketing"
            control="checkbox"
            label={__('Email me news and offers')}
            hint={__('You can change your mind at any time.')}
            checked={details.accepts_marketing}
            error={errors.accepts_marketing ?? null}
            onCheckedChange={(checked) =>
              setDetails((current) => ({ ...current, accepts_marketing: checked }))
            }
            attributes={{ 'data-account-profile-marketing': '' }}
          />
        </Card>
      </form>

      <Card
        className="ec-order-card ec-profile__card"
        role="region"
        aria-labelledby="ec-account-profile-sign-in"
        data-account-profile-sign-in=""
      >
        <div className="ec-profile__intro">
          <h2 id="ec-account-profile-sign-in" className="ec-order-card__title">
            {__('Email and password')}
          </h2>

          {null !== email ? (
            <p className="ec-profile__lead">{__('You sign in with :email.', { email })}</p>
          ) : null}
        </div>

        {null !== profileUrl || null !== passwordUrl ? (
          <div className="ec-profile__links">
            {null !== profileUrl ? (
              <Button
                variant="outline"
                color="neutral"
                href={profileUrl}
                leadingIcon="mail"
                data-account-host-link="profile"
              >
                {__('Change your email')}
              </Button>
            ) : null}

            {null !== passwordUrl ? (
              <Button
                variant="outline"
                color="neutral"
                href={passwordUrl}
                leadingIcon="lock"
                data-account-host-link="password"
              >
                {__('Change your password')}
              </Button>
            ) : null}
          </div>
        ) : null}
      </Card>

      <form onSubmit={savePreferences} data-account-preferences-form="">
        <Card
          className="ec-order-card ec-profile__card"
          role="region"
          aria-labelledby="ec-account-profile-notifications"
          footer={
            <div className="ec-profile__footer">
              <Button
                type="submit"
                variant="outline"
                color="neutral"
                disabled={savingPreferences || null === preferencesUrl}
                data-account-preferences-save=""
              >
                {__('Save notification preferences')}
              </Button>
            </div>
          }
        >
          <div className="ec-profile__intro">
            <h2 id="ec-account-profile-notifications" className="ec-order-card__title">
              {__('Notifications')}
            </h2>
            <p className="ec-profile__lead">{__('You can change your mind at any time.')}</p>
          </div>

          {channelKeys.map((channel) => (
            <fieldset
              key={channel}
              className="ec-profile__channel"
              data-account-preferences-channel={channel}
            >
              {/* With one channel the card's heading says it all; the legend still names the group. */}
              <legend
                className={cx('ec-profile__legend', 1 === channelKeys.length && 'apui-sr-only')}
              >
                {channels[channel]}
              </legend>

              {Object.entries(categories).map(([category, definition]) => {
                const id = `preferences-${channel}-${category}`;

                return (
                  <div key={category} data-account-preference={`${channel}.${category}`}>
                    {'marketing' === category && !consented ? (
                      <Toggle
                        id={id}
                        label={definition.label}
                        description={__('Agree to news and offers in your details above first.')}
                        disabled
                        data-account-preference-needs-consent=""
                      />
                    ) : definition.locked ? (
                      <Toggle
                        id={id}
                        label={definition.label}
                        description={definition.description ?? undefined}
                        checked
                        disabled
                        data-account-preference-locked=""
                      />
                    ) : (
                      <Toggle
                        id={id}
                        label={definition.label}
                        description={definition.description ?? undefined}
                        checked={true === switches[channel]?.[category]}
                        onCheckedChange={(on) => setSwitch(channel, category, on)}
                      />
                    )}
                  </div>
                );
              })}
            </fieldset>
          ))}
        </Card>
      </form>
    </div>
  );
}
