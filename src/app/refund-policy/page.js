import { ASSET_PREFIX_URL } from '@/config';

export const metadata = {
    title: "Refund Policy | Marathon OS",
    description:
      "Refund any Marathon OS purchase within 7 days, for any reason: CAD file conversions, credit packs, 2D drawing sets and library downloads.",
 
      openGraph: {url: "/refund-policy", images: [
        {
          url: `${ASSET_PREFIX_URL}logo-1.png`,
          width: 1200,
          height: 630,
          type: "image/png",
        },
      ],} , metadataBase: new URL("https://marathon-os.com"),
      alternates: {
        canonical: "/refund-policy",
      },
  };
import RefundPolicy from '@/Components/TermsAndConditions/RefundPolicy';
import React from 'react'

export default function RefundPolicyPage() {
    return (
        <RefundPolicy />
    );
}