import { ASSET_PREFIX_URL } from '@/config';
import { PRIVATE_PAGE_ROBOTS } from '@/lib/seo/privatePageMetadata';

export const metadata = {
  title: "Free Online Org Chart Maker | Marathon OS",
  description:
    "Create organizational charts online for free. Add people, set reporting lines and visualize your team structure with an easy chart maker.",
  ...PRIVATE_PAGE_ROBOTS,
  openGraph: {url: "/tools/org-hierarchy/chart-maker", images: [
      {
        url: `${ASSET_PREFIX_URL}logo-1.png`,
        width: 1200,
        height: 630,
        type: "image/png",
      },
    ],} ,
    metadataBase: new URL("https://marathon-os.com"),
    alternates: {
      canonical: "/tools/org-hierarchy/chart-maker", 
    },
  };

import Hierarchy from "@/Components/HierarchyComponent/Hierarchy";
import React from "react";

export default function OrgHierarchy() {
  return <Hierarchy />;
}
