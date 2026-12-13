import React from 'react';
import SoftwareApplicationJsonLd from './SoftwareApplicationJsonLd';
import BreadcrumbListJsonLd from './BreadcrumbListJsonLd';

/**
 * SoftwareApplication + BreadcrumbList for main Marathon OS tool pages.
 */
export default function ToolPageJsonLd({
  name,
  url,
  description,
  price = '0',
  priceCurrency = 'USD',
  offers,
  breadcrumbLinks = [],
  ratingSummary = null,
  aggregateRating = null,
}) {
  return (
    <>
      <SoftwareApplicationJsonLd
        name={name}
        url={url}
        description={description}
        price={price}
        priceCurrency={priceCurrency}
        offers={offers}
        ratingSummary={ratingSummary}
        aggregateRating={aggregateRating}
      />
      <BreadcrumbListJsonLd links={breadcrumbLinks} />
    </>
  );
}
