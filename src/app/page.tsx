import type { Metadata } from "next";
import Link from "next/link";
import { Mark } from "@/components/brand/logo";
import heroCopy from "@/components/home/hero-copy.module.css";
import { HeroStories } from "@/components/home/hero-stories";
import { ArrowRightIcon, DropIcon, FeatherIcon, ReturnIcon, TruckIcon } from "@/components/ui/icons";
import { JsonLd } from "@/components/ui/json-ld";
import { ProductGrid } from "@/components/product/product-grid";
import { products } from "@/lib/catalog";
import { getHeroClips } from "@/lib/hero";
import { itemListJsonLd, organizationJsonLd, socialMetadata, websiteJsonLd } from "@/lib/seo";
import { siteConfig } from "@/lib/site";
import styles from "./home.module.css";

export const metadata: Metadata = {
  title: { absolute: siteConfig.title },
  description: siteConfig.description,
  alternates: { canonical: "/" },
  ...socialMetadata({ title: siteConfig.title, description: siteConfig.description, path: "/" }),
};

const VALUES = [
  { Icon: FeatherIcon, title: "Second-skin feel", text: "Buttery four-way stretch that moves with you." },
  { Icon: DropIcon, title: "Sweat-wicking", text: "Dries fast and stays opaque, rep after rep." },
  { Icon: TruckIcon, title: "Free shipping over ₪350", text: "Delivered across Israel in 2–5 business days." },
  { Icon: ReturnIcon, title: "30-day returns", text: "Not the right fit? Send it back for free." },
];

export default function HomePage() {
  const clips = getHeroClips();

  return (
    <>
      <HeroStories clips={clips}>
        <div className={heroCopy.copy}>
          <p className={heroCopy.kicker}>New · Nest Bra Tank &amp; Soar Flare Leggings</p>
          <h1 className={heroCopy.title}>Move like water.</h1>
          <p className={heroCopy.lede}>Second-skin women&apos;s activewear made for flow, sweat and everything in between.</p>
          <div className={heroCopy.ctas}>
            <a href="#collection" className="btn btn-light">
              Shop the collection
            </a>
            <Link href="/shop" className={`btn btn-outline ${heroCopy.ghost}`}>
              View all
            </Link>
          </div>
        </div>
      </HeroStories>

      <section id="collection" className="section" aria-labelledby="collection-title">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">The collection</p>
              <h2 id="collection-title" className="section-title">
                Five pieces, made to move.
              </h2>
            </div>
            <Link href="/shop" className={`link-arrow ${styles.headLink}`}>
              Shop all <ArrowRightIcon size={16} />
            </Link>
          </div>
          <ProductGrid products={products} />
        </div>
      </section>

      <section className={styles.story} aria-labelledby="story-title">
        <div className={`container ${styles.storyInner}`}>
          <Mark className={styles.storyMark} />
          <p className="eyebrow">Why Alma Activa</p>
          <h2 id="story-title" className={styles.storyTitle}>
            Activewear reduced to what matters — fabric that feels like nothing, lines that flatter, and a little bird you&apos;ll
            recognise.
          </h2>
          <Link href="/products/soar-flare-leggings" className="btn btn-primary">
            Meet the Soar flares
          </Link>
        </div>
      </section>

      <section className="section" aria-label="Why shop with us">
        <div className="container">
          <ul className={styles.values}>
            {VALUES.map(({ Icon, title, text }) => (
              <li key={title} className={styles.value}>
                <Icon size={24} />
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <JsonLd data={[organizationJsonLd(), websiteJsonLd(), itemListJsonLd(products)]} />
    </>
  );
}
