import type { Meta, StoryObj } from '@storybook/react-vite';

import { money, orderDetails, orderLine, orderTotals, pageProps } from '../../fixtures';
import { OrderDetails } from './OrderDetails';

const meta: Meta<typeof OrderDetails> = {
  title: 'Order/OrderDetails',
  component: OrderDetails,
  parameters: { inertiaPage: { props: pageProps() } },
  args: { order: orderDetails({ customerNote: 'Please leave it at the side door.' }) },
};

export default meta;

type Story = StoryObj<typeof OrderDetails>;

export const Default: Story = {};

export const WithDownloadsAndRefund: Story = {
  args: {
    order: orderDetails({
      downloads: [{ id: 7, name: 'Field guide (PDF)', remaining: 3, expires: 'April 4, 2026' }],
      billingSameAsShipping: false,
      billingAddress: { lines: ['Ada Lovelace', '1 Ledger Lane', 'Boston, MA 02108'], phone: null },
      totals: orderTotals({ refunded: money(2800) }),
    }),
    downloadsUrl: '#',
  },
};

export const FreeGiftNoPayment: Story = {
  args: {
    order: orderDetails({
      lines: [orderLine({ free: true, options: [], variant: null })],
      itemCount: 1,
      paymentMethod: null,
    }),
  },
};

export const Dark: Story = { globals: { theme: 'dark' } };

export const RightToLeft: Story = { globals: { dir: 'rtl' } };
