import type { Meta, StoryObj } from '@storybook/react-vite';

import { backInStock, pageProps, productShow, simpleForm, variableForm } from '../../../fixtures';
import { storefrontLayout } from '../../layout/StorefrontLayout';
import ProductShow from './Show';

const meta: Meta<typeof ProductShow> = {
  title: 'Pages/Product/Show',
  component: ProductShow,
  parameters: { layout: 'fullscreen' },
  decorators: [(Story) => storefrontLayout(<Story />)],
};

export default meta;

type Story = StoryObj<typeof ProductShow>;

function story(overrides: Parameters<typeof productShow>[0] = {}, related = true): Story {
  const props = productShow(overrides);
  const { relatedProducts: _relatedProducts, ...withoutRelated } = props;

  return {
    args: related ? props : withoutRelated,
    parameters: {
      inertiaPage: {
        component: 'EcommerceStorefront/Product/Show',
        props: pageProps((related ? props : withoutRelated) as unknown as Record<string, unknown>),
      },
    },
  };
}

export const Simple: Story = story({}, true);
export const LoadingSuggestions: Story = story({}, false);
export const Variable: Story = story({ form: { component: 'variable', props: variableForm() } });
export const SoldOut: Story = story({
  stock: {
    status: 'out_of_stock',
    quantity: 0,
    label: 'Out of stock',
    icon: 'x',
    color: 'error',
    purchasable: false,
  },
  form: { component: 'simple', props: simpleForm({ canAdd: false, backInStock }) },
  soldOut: { component: 'sold-out' },
});
export const Unavailable: Story = story({ form: null });
export const AddedToCart: Story = story({
  feedback: {
    openCart: false,
    announcement: 'Added to your cart.',
    notifySubscribed: false,
    reviewSubmitted: null,
  },
});
