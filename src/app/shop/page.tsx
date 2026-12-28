import type { Metadata } from "next";
import { JsonLd } from "@/components/ui/json-ld";
import { ShopGrid } from "@/components/product/shop-grid";
import { products } from "@/lib/catalog";
import { breadcrumbJsonLd, itemListJsonLd, socialMetadata } from "@/lib/seo";

const title = "Shop women's activewear — sports bras, leggings, shorts & jackets";
const description =
  "Shop the Alma Activa SS27 collection — bra tank, sports bras, leggings, flares, bike shorts, tracksuit pants and a hooded jacket in black, brown, green and blue. Free shipping in Israel over ₪350.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/shop" },
  ...socialMetadata({ title: `${title} | Alma Activa`, description, path: "/shop" }),
};

export default function ShopPage() {
  return (
    <div className="container section">
      <header className="section-head">
        <div>
          <p className="eyebrow">Shop all · {products.length} pieces</p>
          <h1 className="page-title" style={{ marginTop: 10 }}>
            The collection
          </h1>
          <p className="muted" style={{ marginTop: 12, maxWidth: "52ch" }}>
            The SS27 collection in four colors. Filter by type, or pick a color to see every piece in it.
          </p>
        </div>
      </header>
      <ShopGrid products={products} />
      <JsonLd
        data={[
          itemListJsonLd(products),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Shop", path: "/shop" },
          ]),
        ]}
      />
    </div>
  );
}
