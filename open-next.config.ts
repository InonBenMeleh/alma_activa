import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// The storefront has no ISR / revalidation, so no incremental cache (R2/KV) is needed.
export default defineCloudflareConfig();
