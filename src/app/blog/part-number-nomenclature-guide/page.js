
export const metadata = {
  title: "Part Number Nomenclature: A Complete Guide | Marathon OS",
  description:
    "Part number nomenclature explained: why it matters, common formats, best practices and real examples of structured part numbering for traceability.",
    openGraph: {url: "/blog/part-number-nomenclature-guide", images: [
      
      {
        url: "https://d2o2bcehk92sin.cloudfront.net/part_blog_img_compressed.webp",
        width: 1200,
        height: 630,
        type: "image/webp",
      },
    ],} ,metadataBase: new URL("https://marathon-os.com"),
    alternates: {
      canonical: "/blog/part-number-nomenclature-guide", 
    },
};
import Blogs from '@/Components/Blog/Blogs'
import React from 'react'

function Blog() {
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "Part Number Nomenclature: A Complete Guide to Structured Part Identification",
    description:
      "Learn everything about Part Number Nomenclature, including its importance, best practices, common formats, and real-world examples.",
    author: {
      "@type": "Organization",
      name: "Marathon OS",
    },
    publisher: {
      "@type": "Organization",
      name: "Marathon OS",
    },
    mainEntityOfPage: "https://marathon-os.com/blog/part-number-nomenclature-guide",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <Blogs />
    </>
  )
}

export default Blog