import { z } from "zod";
import { COLOR_IDS, SIZES } from "@/lib/catalog";

/** Shape of a bag sent by the browser. Shared by checkout and the saved cart. */
const cartLine = z.object({
  slug: z.string().min(1).max(80),
  color: z.enum(COLOR_IDS),
  size: z.enum(SIZES),
  quantity: z.number().int().min(1).max(10),
});

export type CartLine = z.infer<typeof cartLine>;

export const checkoutCartSchema = z.array(cartLine).min(1).max(30);

/** A saved bag may be empty, and may hold more lines than one checkout accepts. */
export const savedCartSchema = z.array(cartLine).max(200);
