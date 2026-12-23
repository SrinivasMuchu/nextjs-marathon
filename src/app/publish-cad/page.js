import { ASSET_PREFIX_URL } from '@/config';

export const metadata = {
  title: "Publish & Sell Your CAD Designs | Marathon OS",
  description:
    "Upload your CAD designs to the Marathon OS library. Each upload is reviewed before going live; set a price and keep 90% of every sale.",
  openGraph: {
    url: "/publish-cad",
    images: [
      {
        url: `${ASSET_PREFIX_URL}logo-1.png`,
        width: 1200,
        height: 630,
        type: "image/png",
      },
    ],
  }, metadataBase: new URL("https://marathon-os.com"),
  alternates: {
    canonical: "/publish-cad",
  },
};


import React from 'react'
import CreatorDashboard from '@/Components/CreatorsLanding/CreatorDashboard'

function PublishCad() {
  return (
    <>
      <CreatorDashboard/>
    </>
  )
}

export default PublishCad
