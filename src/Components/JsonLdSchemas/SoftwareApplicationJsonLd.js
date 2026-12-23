import React from 'react';
import { buildAggregateRatingSchema } from '@/api/feedbackQuotesApi';

/**
 * SoftwareApplication JSON-LD in initial HTML (server-rendered).
 * Pass ratingSummary from getPublicRatingSummary({ route }) / ({ family: 'drawing' })
 * so converter + techdraw pages share family averages (e.g. all mesh→solid).
 */
function SoftwareApplicationJsonLd({
  name,
  url,
  description,
  price = '0',
  priceCurrency = 'USD',
  offers,
  applicationCategory = 'EngineeringApplication',
  ratingSummary = null,
  aggregateRating = null,
}) {
  if (!name || !url) return null;

  const rating =
    aggregateRating ||
    buildAggregateRatingSchema(ratingSummary) ||
    undefined;

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name,
    applicationCategory,
    operatingSystem: 'Web',
    url,
    ...(description ? { description } : {}),
    // offers === null means "price unknown" (e.g. pricing API failed): omit the Offer
    // rather than tell Google the tool costs 0.
    ...(offers === null
      ? {}
      : {
          offers: offers || {
            '@type': 'Offer',
            price,
            priceCurrency,
          },
        }),
    ...(rating ? { aggregateRating: rating } : {}),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export default SoftwareApplicationJsonLd;
