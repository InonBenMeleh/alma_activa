import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/ui/json-ld";
import { ProductCard } from "@/components/product/product-card";
import { ProductView } from "@/components/product/product-view";
import { PRODUCT_IMAGE, getProduct, productImage, productUrl, products } from "@/lib/catalog";
import { formatPrice } from "@/lib/money";
import { breadcrumbJsonLd, productJsonLd, socialMetadata } from "@/lib/seo";
import styles from "./product-page.module.css";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};

  const colors = product.colors.map((c) => c.name).join(", ");
  const title = `${product.name} — ${colors}`;
  const description = `${product.tagline} ${formatPrice(product.price)}. Available in ${colors.toLowerCase()}, sizes XS–XL. Free shipping in Israel over ₪350.`;

  return {
    title,
    description,
    alternates: { canonical: productUrl(product.slug) },
    ...socialMetadata({
      title: `${title} | Alma Activa`,
      description,
      path: productUrl(product.slug),
      images: product.colors.map((c) => ({
        url: productImage(product.slug, c.id),
        width: PRODUCT_IMAGE.width,
        height: PRODUCT_IMAGE.height,
        alt: `${product.name} in ${c.name}`,
      })),
    }),
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const related = products.filter((p) => p.slug !== product.slug);

  return (
    <>
      <div className={`container ${styles.page}`}>
        <nav aria-label="Breadcrumb" className={styles.breadcrumbs}>
          <ol>
            <li>
              <Link href="/">Home</Link>
            </li>
            <li>
              <Link href="/shop">Shop</Link>
            </li>
            <li aria-current="page">{product.name}</li>
          </ol>
        </nav>
        <ProductView product={product} />
      </div>

      <section className="section" aria-labelledby="related-title">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">Complete the set</p>
              <h2 id="related-title" className="section-title">
                Wear it with
              </h2>
            </div>
          </div>
          <ul className={styles.related}>
            {related.map((p) => (
              <li key={p.slug}>
                <ProductCard product={p} sizes="(min-width: 720px) 45vw, 100vw" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <JsonLd
        data={[
          productJsonLd(product),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Shop", path: "/shop" },
            { name: product.name, path: productUrl(product.slug) },
          ]),
        ]}
      />
    </>
  );
}
