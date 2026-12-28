import { eq } from "drizzle-orm";
import { db } from "@/db";
import { carts } from "@/db/schema";
import { savedCartSchema } from "@/lib/cart-schema";
import { getSession } from "@/lib/session";

const unauthorized = () => Response.json({ error: "Not signed in" }, { status: 401 });

/** The signed-in customer's saved bag. */
export async function GET() {
  const session = await getSession();
  if (!session) return unauthorized();
  const [cart] = await db.select({ items: carts.items }).from(carts).where(eq(carts.customerId, session.user.id)).limit(1);
  return Response.json({ items: cart?.items ?? [] }, { headers: { "Cache-Control": "no-store" } });
}

/** Replaces the signed-in customer's saved bag. */
export async function PUT(request: Request) {
  const session = await getSession();
  if (!session) return unauthorized();
  const parsed = savedCartSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid cart" }, { status: 400 });

  const items = parsed.data;
  await db
    .insert(carts)
    .values({ customerId: session.user.id, items })
    .onConflictDoUpdate({ target: carts.customerId, set: { items, updatedAt: new Date() } });
  return Response.json({ ok: true });
}
