import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { productCard, productCards, prices, stock } from '../../fixtures';
import { ProductCard, getRegistries } from '../../src';

describe('ProductCard', () => {
  it('draws the card with its image, category, linked name and price', () => {
    const { container } = render(<ProductCard card={productCard()} />);
    const card = container.querySelector('article')!;

    expect(card).toHaveClass('apui-card', 'ec-product-card');
    expect(card).toHaveAttribute('data-product-card', '1');
    expect(card).toHaveAttribute('data-interactive', '');
    expect(card.querySelector('img')).toHaveAttribute('loading', 'lazy');
    expect(card.querySelector('img')).toHaveAttribute('width', '600');
    expect(screen.getByText('Clothing')).toHaveClass('ec-product-card__category');
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Linen shirt');
    expect(screen.getByRole('link', { name: 'Linen shirt' })).toHaveAttribute(
      'href',
      'https://shop.test/shop/products/linen-shirt',
    );
    expect(card.querySelector('.ec-price')).toHaveTextContent('$48.00');
  });

  it('quick-adds with the product named for screen readers', async () => {
    const onQuickAdd = vi.fn();
    render(<ProductCard card={productCard()} onQuickAdd={onQuickAdd} />);

    await userEvent.click(screen.getByRole('button', { name: 'Add to cart: Linen shirt' }));

    expect(onQuickAdd).toHaveBeenCalledWith(expect.objectContaining({ id: 1 }));
  });

  it('disables quick add while it is pending', () => {
    render(<ProductCard card={productCard()} quickAddPending />);

    expect(screen.getByRole('button', { name: 'Add to cart: Linen shirt' })).toBeDisabled();
  });

  it('draws "Choose options" as a hidden button and puts it in the link', () => {
    const { container } = render(<ProductCard card={productCards[2]!} />);

    expect(container.querySelector('[data-cta="options"]')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('link', { name: 'Canvas tote: Choose options' })).toBeInTheDocument();
    expect(container.querySelector('.ec-product-card__placeholder')).not.toBeNull();
    expect(container.querySelector('[data-product-card-category]')).toBeNull();
  });

  it('draws a disabled "Sold out" and marks the card', () => {
    const { container } = render(<ProductCard card={productCards[3]!} />);

    expect(container.querySelector('article')).toHaveAttribute('data-sold-out', '');
    expect(screen.getByRole('button', { name: 'Sold out: Ceramic mug' })).toBeDisabled();
    expect(container.querySelector('.ec-stock')).toHaveTextContent('Out of stock');
  });

  it('shows the sale and custom badges, rating and low stock', () => {
    const { container } = render(<ProductCard card={productCards[1]!} />);
    const badges = container.querySelector('[data-product-card-badges]')!;

    expect(badges).toHaveTextContent('Sale');
    expect(badges).toHaveTextContent('New');
    expect(container.querySelector('[data-price-discount]')).toBeNull();
    expect(container.querySelector('.ec-rating')).toHaveAttribute('data-compact', '');
    expect(container.querySelector('.ec-stock')).toHaveTextContent('Only 3 left');
  });

  it('leaves out the meta row for an unrated product in stock', () => {
    const { container } = render(
      <ProductCard card={productCard({ rating: productCards[2]!.rating, stock: stock.inStock })} />,
    );

    expect(container.querySelector('.ec-product-card__meta')).toBeNull();
  });

  it('hides the price and rating when asked', () => {
    const { container } = render(
      <ProductCard
        card={productCard({ price: prices.sale })}
        showPrice={false}
        showRating={false}
      />,
    );

    expect(container.querySelector('.ec-price')).toBeNull();
    expect(container.querySelector('.ec-rating')).toBeNull();
  });

  it('draws registered card actions with the card', () => {
    const Wishlist = ({ card }: { card: { name: string } }) => (
      <button type="button">Save {card.name}</button>
    );
    getRegistries().productCardActions.register('wishlist', Wishlist);

    const { container } = render(
      <ProductCard card={productCard({ actions: ['wishlist', 'missing'] })} />,
    );

    expect(container.querySelector('[data-product-card-actions]')).toContainElement(
      screen.getByRole('button', { name: 'Save Linen shirt' }),
    );
  });

  it('draws the name without a link when there is no product page', () => {
    render(<ProductCard card={productCard({ url: null, cta: null, headingLevel: 2 })} />);

    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Linen shirt');
    expect(screen.queryByRole('button')).toBeNull();
  });
});
