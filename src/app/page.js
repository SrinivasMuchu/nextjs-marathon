import HomePage from "@/Components/Home/HomePage";
import { IMAGEURLS } from "@/config";
import { buildPageMetadata } from "@/lib/seo/pageMetadata";
import { getConverterPricingForRender } from "@/lib/converterPricingServer";
import { applyConverterFreePlanText } from "@/lib/converterPricing";
import styles from "./page.module.css";

const CANONICAL_PATH = "/";
const TITLE = "Online CAD Tools to Convert, View & Draw CAD Files | Marathon OS";
const DESCRIPTION =
  "Convert STEP, STL, 3MF, IGES, OBJ, 3DM, DXF and DWG files, view CAD models in 3D, extract a BOM and make 2D drawings from STEP online. First 2 files free.";

export async function generateMetadata() {
  // Cached public pricing-info (5 min): "First 2 files free" follows the admin's free plan.
  const { pricingInfo } = await getConverterPricingForRender();
  return buildPageMetadata({
    title: TITLE,
    description: applyConverterFreePlanText(DESCRIPTION, pricingInfo),
    canonicalPath: CANONICAL_PATH,
    image: IMAGEURLS.ogHome,
  });
}

export default function Home() {
  return (
    <div className={styles["marathon"]}>
      <HomePage />
    </div>
  );
}
