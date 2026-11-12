import type { Metadata } from "next";
import { JsonLd } from "@/components/ui/json-ld";
import { ShopGrid } from "@/components/product/shop-grid";
import { products } from "@/lib/catalog";
import { breadcrumbJsonLd, itemListJsonLd, socialMetadata } from "@/lib/seo";

const title = "Shop women's activewear — sports bra, leggings & biker shorts";
const description =
  "Shop the Alma Activa collection: the Wave sports bra, Flow high-rise leggings and Tide biker shorts, each in black, blue and white. Free shipping in Israel over ₪350.";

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
            Second-skin essentials in three colors. Pick a color to see every piece in it.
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
