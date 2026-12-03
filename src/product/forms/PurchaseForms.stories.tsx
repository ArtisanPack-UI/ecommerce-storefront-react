import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';

import {
  PRODUCT_URL,
  backInStock,
  bundledForm,
  digitalForm,
  groupedForm,
  optionsForm,
  pageProps,
  simpleForm,
  variableForm,
} from '../../../fixtures';
import { PurchaseFormContext } from '../PurchaseFormContext';
import { BundledForm } from './BundledForm';
import { DigitalForm } from './DigitalForm';
import { GroupedForm } from './GroupedForm';
import { OptionsForm } from './OptionsForm';
import { SimpleForm } from './SimpleForm';
import { VariableForm } from './VariableForm';

interface FormStoryArgs {
  form: ComponentType<never>;
  props: object;
  announcement?: string | null;
  notifySubscribed?: boolean;
}

function FormStory({ form, props, announcement = null, notifySubscribed = false }: FormStoryArgs) {
  const Form = form as ComponentType<object>;

  return (
    <PurchaseFormContext.Provider
      value={{
        productName: 'Linen shirt',
        productUrl: PRODUCT_URL,
        variantId: null,
        announcement,
        notifySubscribed,
      }}
    >
      <div style={{ maxInlineSize: 480 }}>
        <Form {...props} />
      </div>
    </PurchaseFormContext.Provider>
  );
}

const meta: Meta<typeof FormStory> = {
  title: 'Product/Purchase forms',
  component: FormStory,
  parameters: { inertiaPage: { props: pageProps() } },
};

export default meta;

type Story = StoryObj<typeof FormStory>;

const withErrors = (purchase: Record<string, string>) => ({
  inertiaPage: { props: pageProps({ errors: { purchase } }) },
});

export const Simple: Story = { args: { form: SimpleForm, props: simpleForm() } };
export const SimpleAdded: Story = {
  args: { form: SimpleForm, props: simpleForm(), announcement: 'Added to your cart.' },
};
export const SimpleBlocked: Story = {
  args: {
    form: SimpleForm,
    props: simpleForm({ canAdd: false, blockedReason: 'No price in your currency.' }),
  },
};
export const SimpleError: Story = {
  args: { form: SimpleForm, props: simpleForm() },
  parameters: withErrors({ quantity: 'You can add at most 99 at once.' }),
};
export const NotifyMe: Story = {
  args: { form: SimpleForm, props: simpleForm({ canAdd: false, backInStock }) },
};
export const NotifyMeSubscribed: Story = {
  args: { form: SimpleForm, props: simpleForm({ backInStock }), notifySubscribed: true },
};
export const Variable: Story = { args: { form: VariableForm, props: variableForm() } };
export const VariableChosen: Story = {
  args: {
    form: VariableForm,
    props: variableForm({
      selected: { '1': 11, '2': 21 },
      variantId: 101,
      canAdd: true,
      blockedReason: null,
      selectionNotice: 'Size cleared: not available with Blue.',
    }),
  },
};
export const VariableError: Story = {
  args: { form: VariableForm, props: variableForm() },
  parameters: withErrors({ 'selected.2': 'Choose a size to add this to your cart.' }),
};
export const Grouped: Story = { args: { form: GroupedForm, props: groupedForm() } };
export const GroupedEmpty: Story = {
  args: { form: GroupedForm, props: groupedForm({ rows: [] }) },
};
export const GroupedError: Story = {
  args: { form: GroupedForm, props: groupedForm() },
  parameters: withErrors({ quantities: 'Choose at least one product.' }),
};
export const Bundled: Story = { args: { form: BundledForm, props: bundledForm() } };
export const Digital: Story = { args: { form: DigitalForm, props: digitalForm() } };
export const DigitalError: Story = {
  args: { form: DigitalForm, props: digitalForm() },
  parameters: withErrors({ license_type: 'Choose a license.' }),
};
export const Options: Story = { args: { form: OptionsForm, props: optionsForm() } };
export const OptionsError: Story = {
  args: { form: OptionsForm, props: optionsForm() },
  parameters: withErrors({
    'options.engraving': 'Keep the engraving under 12 characters.',
    options: 'These options are not available together.',
  }),
};
