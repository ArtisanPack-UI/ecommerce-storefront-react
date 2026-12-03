/**
 * The storefront's client registries.
 *
 * One set per page load: the first storefront page to render creates them
 * and fires `ap.ecommerceStorefront.register` with them, so satellites and
 * hosts register their components before anything draws.
 *
 * @since 1.0.0
 */

import { doAction } from '@artisanpack-ui/hooks-js';
import {
  HOOKS,
  createRegistries,
  type EcommerceStorefrontRegistries,
} from '@artisanpack-ui/ecommerce-storefront-core';
import type { ComponentType } from 'react';

import { registerStorefrontIcons } from './icons';

/**
 * Any React component a registry holds. Each registry documents the props
 * its components receive.
 *
 * @since 1.0.0
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type RegisteredComponent = ComponentType<any>;

/**
 * The registries with React components.
 *
 * @since 1.0.0
 */
export type ReactStorefrontRegistries = EcommerceStorefrontRegistries<RegisteredComponent>;

/**
 * Built-in registrations, added before `ap.ecommerceStorefront.register`
 * fires so a satellite can replace them under the same key.
 */
const builtIns: Array<(registries: ReactStorefrontRegistries) => void> = [];

let registries: ReactStorefrontRegistries | null = null;

/**
 * Adds a built-in registration. The storefront's own modules call this
 * when they load. Added after the registries exist, it fills only the keys
 * nothing has taken, so it never replaces a satellite's component.
 *
 * @since 1.0.0
 *
 * @param register - Registers the built-in components.
 */
export function addBuiltInRegistration(
  register: (registries: ReactStorefrontRegistries) => void,
): void {
  builtIns.push(register);

  if (null !== registries) {
    register(keepExisting(registries));
  }
}

/**
 * The registries, with `register()` skipping keys that are already taken.
 *
 * @param current - The live registries.
 * @returns A view whose registrations never replace an entry.
 */
function keepExisting(current: ReactStorefrontRegistries): ReactStorefrontRegistries {
  const view: Record<string, unknown> = {};

  for (const [name, registry] of Object.entries(current)) {
    view[name] = {
      ...registry,
      register: (key: string, component: RegisteredComponent, options?: { position?: number }) => {
        if (!registry.has(key)) {
          registry.register(key, component, options);
        }
      },
    };
  }

  return view as unknown as ReactStorefrontRegistries;
}

/**
 * The registries, created and handed to `ap.ecommerceStorefront.register`
 * on the first call.
 *
 * @since 1.0.0
 *
 * @returns The registries.
 */
export function getRegistries(): ReactStorefrontRegistries {
  if (null === registries) {
    registerStorefrontIcons();

    const created = createRegistries<RegisteredComponent>();

    for (const register of builtIns) {
      register(created);
    }

    registries = created;
    doAction(HOOKS.register, created);
  }

  return registries;
}

/**
 * Forgets the registries, so the next {@link getRegistries} call builds and
 * registers them again. For tests.
 *
 * @since 1.0.0
 */
export function resetRegistries(): void {
  registries = null;
}
