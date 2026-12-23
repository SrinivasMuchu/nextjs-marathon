import { ASSET_PREFIX_URL } from "@/config";

export const metadata = {
    title: "Contact us | Marathon OS",
    description:
      "Questions about CAD conversion, credits, 2D drawings, the CAD library or CAD services? Contact the Marathon OS team and we will get back to you.",
      openGraph: {url: "/contact-us", images: [
        {
          url: `${ASSET_PREFIX_URL}logo-1.png`,
          width: 1200,
          height: 630,
          type: "image/png",
        },
      ],} , metadataBase: new URL("https://marathon-os.com"),
      alternates: {
        canonical: "/contact-us",
      },
  };
import ContactUs from '@/Components/HomePages/ContactUs/ContactUs';
import React from 'react'

export default function RefundPolicyPage() {
    return (
        <ContactUs />
    );
}