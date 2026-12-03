/**
 * `EcommerceStorefront/Product/Show`: the product page.
 *
 * Mirrors ecommerce-storefront-livewire's `livewire/product/show`: the
 * breadcrumbs, the gallery beside the summary (category, name, rating,
 * price, short description, stock and SKU, the purchase form, the sold-out
 * notice and the highlights), the "Product details" accordion, then the
 * page's sections (reviews, upsells, related products) from the
 * `productSections` registry.
 *
 * The purchase form comes from the `productForms` registry under
 * `form.component`, so a satellite's product type draws its own form.
 *
 * @since 1.0.0
 */

import { __, type ProductShowProps } from '@artisanpack-ui/ecommerce-storefront-core';
import { Accordion, AccordionItem, Alert, Breadcrumbs, Icon } from '@artisanpack-ui/react';
import { useEffect, useMemo, useRef, type ReactElement } from 'react';

import { GALLERY_SHOW_EVENT, Gallery } from '../../components/Gallery';
import { Price } from '../../components/Price';
import { RatingSummary } from '../../components/RatingSummary';
import { StockStatus } from '../../components/StockStatus';
import { storefrontLayout } from '../../layout/StorefrontLayout';
import { registerProductBuiltIns } from '../../product/builtIns';
import { PurchaseFormContext } from '../../product/PurchaseFormContext';
import { StorefrontSections } from '../../product/StorefrontSections';
import { getRegistries } from '../../registries';

registerProductBuiltIns();

/**
 * The product page.
 *
 * @since 1.0.0
 *
 * @param props - The page's props.
 * @returns The page.
 */
export default function ProductShow({
  product,
  variantId,
  gallery,
  price,
  stock,
  shortDescription,
  description,
  specifications,
  shippingReturns,
  category,
  breadcrumbs,
  highlights,
  form,
  soldOut,
  sections,
  feedback,
}: ProductShowProps): ReactElement {
  const registries = getRegistries();
  const nameId = `ec-product-${product.id}-name`;
  const detailsId = `ec-product-${product.id}-details`;
  const scope = `product-${product.id}`;
  const Form = null === form ? undefined : registries.productForms.get(form.component)?.component;
  const SoldOut =
    null === soldOut ? undefined : registries.productSections.get(soldOut.component)?.component;
  const shownImage = useRef(gallery.active);
  const formContext = useMemo(
    () => ({
      productName: product.name,
      productUrl: product.url,
      variantId,
      announcement: feedback.announcement,
      notifySubscribed: feedback.notifySubscribed,
    }),
    [product.name, product.url, variantId, feedback.announcement, feedback.notifySubscribed],
  );

  // A variant change reloads the gallery with that variant's image active;
  // the gallery keeps its own state across the visit, so tell it, as the
  // Livewire page dispatches `ecommerce-gallery-show`.
  useEffect(() => {
    if (shownImage.current === gallery.active) {
      return;
    }

    shownImage.current = gallery.active;

    const image = gallery.items[gallery.active];

    if (undefined !== image) {
      window.dispatchEvent(
        new CustomEvent(GALLERY_SHOW_EVENT, { detail: { scope, url: image.url } }),
      );
    }
  }, [gallery, scope]);

  return (
    <article className="ec-product" aria-labelledby={nameId} data-product-page={product.id}>
      {breadcrumbs.length > 1 ? (
        <Breadcrumbs
          items={breadcrumbs.map((crumb) => ({
            label: crumb.label,
            ...(null !== crumb.url ? { href: crumb.url } : {}),
          }))}
          label={__('Breadcrumb')}
        />
      ) : null}

      <div className="ec-product__top">
        <Gallery
          items={gallery.items}
          name={gallery.name}
          active={gallery.active}
          thumbnails={gallery.thumbnails}
          zoom={gallery.zoom}
          scope={scope}
        />

        <div className="ec-product__summary" data-product-summary="">
          {null !== category ? (
            null !== category.url ? (
              <a href={category.url} className="ec-product__category" data-product-category="">
                {category.name}
              </a>
            ) : (
              <p className="ec-product__category" data-product-category="">
                {category.name}
              </p>
            )
          ) : null}

          <h1 id={nameId} className="ec-product__name">
            {product.name}
          </h1>

          <RatingSummary rating={product.rating} />

          <Price price={price} size="lg" data-product-price="" />

          {null !== shortDescription ? (
            <div
              className="apui-prose ec-product__short-description"
              data-product-short-description=""
              dangerouslySetInnerHTML={{ __html: shortDescription }}
            />
          ) : null}

          <div className="ec-product__meta">
            <StockStatus stock={stock} data-product-stock="" />

            {null !== product.sku && '' !== product.sku ? (
              <p className="ec-product__sku" data-product-sku="">
                {__('SKU')} <code>{product.sku}</code>
              </p>
            ) : null}
          </div>

          <div className="ec-product__purchase">
            {null !== form ? (
              undefined !== Form ? (
                <PurchaseFormContext.Provider value={formContext}>
                  <Form key={`${form.component}-${product.id}`} {...form.props} />
                </PurchaseFormContext.Provider>
              ) : null
            ) : (
              <Alert
                icon="info"
                title={__("This product can't be purchased online")}
                data-product-unavailable=""
              />
            )}

            {undefined !== SoldOut ? <SoldOut productId={product.id} /> : null}
          </div>

          {highlights.length > 0 ? (
            <ul
              role="list"
              className="apui-card ec-product__highlights"
              data-surface="default"
              data-product-highlights=""
            >
              {highlights.map((highlight) => (
                <li key={highlight.title} className="ec-product__highlight">
                  <Icon
                    name={highlight.icon}
                    className="ec-product__highlight-icon"
                    aria-hidden="true"
                  />
                  <span>
                    <span className="ec-product__highlight-title">{highlight.title}</span>
                    {null !== highlight.description ? (
                      <span className="ec-product__highlight-description">
                        {highlight.description}
                      </span>
                    ) : null}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>

      {null !== description || specifications.length > 0 || null !== shippingReturns ? (
        <section
          className="ec-product__details"
          aria-labelledby={detailsId}
          data-product-details=""
        >
          <h2 id={detailsId} className="ec-product__section-title">
            {__('Product details')}
          </h2>

          <Accordion defaultValue={['description']} collapsible className="ec-product__accordion">
            {null !== description ? (
              <AccordionItem
                value="description"
                title={__('Description')}
                data-details-section="description"
              >
                <div className="apui-prose" dangerouslySetInnerHTML={{ __html: description }} />
              </AccordionItem>
            ) : null}

            {specifications.length > 0 ? (
              <AccordionItem
                value="specifications"
                title={__('Specifications')}
                data-details-section="specifications"
              >
                <div className="apui-table ec-product__specs" data-density="compact">
                  <div data-scope="table" data-part="scroll">
                    <table data-scope="table" data-part="table">
                      <caption className="apui-sr-only">{__('Specifications')}</caption>
                      <tbody>
                        {specifications.map((row) => (
                          <tr key={row.label} data-scope="table" data-part="row">
                            <th scope="row">{row.label}</th>
                            <td>{row.value}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </AccordionItem>
            ) : null}

            {null !== shippingReturns ? (
              <AccordionItem
                value="shipping"
                title={__('Shipping & returns')}
                data-details-section="shipping"
              >
                <div className="apui-prose" dangerouslySetInnerHTML={{ __html: shippingReturns }} />
              </AccordionItem>
            ) : null}
          </Accordion>
        </section>
      ) : null}

      <StorefrontSections
        sections={sections}
        registry="productSections"
        extra={{ productId: product.id, reviewSubmitted: feedback.reviewSubmitted }}
      />
    </article>
  );
}

ProductShow.layout = storefrontLayout;
