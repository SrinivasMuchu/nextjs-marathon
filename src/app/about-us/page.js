export const metadata = {
  title: "About Us | Marathon OS",
  description:
    "Meet the team behind Marathon OS: online tools to convert, view and draw CAD files, a 3D and 2D CAD library, and CAD agency matching for engineers.",
  openGraph: {
    url: "/about-us",
    images: [
      {
        url: "https://marathon-web-assets.s3.ap-south-1.amazonaws.com/logo-1.png",
        width: 1200,
        height: 630,
        type: "image/png",
      },
    ],
  },
  metadataBase: new URL("https://marathon-os.com"),
  alternates: {
    canonical: "/about-us",
  },
};

import AboutUs from '@/Components/HomePages/AboutUs/AboutUs'
import React from 'react'

function AboutUsPage() {
  return (
    <AboutUs/>
  )
}

export default AboutUsPage