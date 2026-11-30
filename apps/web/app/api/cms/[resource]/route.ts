import { NextRequest } from "next/server";
import { z } from "zod";
import { paginationQuerySchema, positiveIntIdSchema, slugSchema } from "@we-arrange/validation";
import { createPublicAnonClient } from "@we-arrange/database/clients";
import { AppError } from "@we-arrange/database/errors";
import {
  CMS_PUBLIC_RESOURCES,
  type CmsPublicResource,
  listPublicCmsResource,
} from "@/services/cms/cmsService";
import { fail, ok, parseSearchParams } from "@/services/http/response";

const cmsQuerySchema = paginationQuerySchema.extend({
  slug: slugSchema.optional(),
  category: z.string().trim().min(1).max(100).optional(),
  categoryId: positiveIntIdSchema.optional(),
  subTradition: z.string().trim().min(1).max(100).optional(),
  q: z.string().trim().max(120).optional(),
  includeGallery: z
    .enum(["true", "false", "1", "0"])
    .optional()
    .transform((v) => v === "true" || v === "1"),
});

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ resource: string }> }
) {
  try {
    const { resource } = await context.params;
    if (!CMS_PUBLIC_RESOURCES.includes(resource as CmsPublicResource)) {
      throw new AppError("NOT_FOUND", 404, `Unknown CMS resource '${resource}'.`);
    }
    const query = parseSearchParams(request.nextUrl.searchParams, cmsQuerySchema);
    const supabase = createPublicAnonClient();
    const res = await listPublicCmsResource(supabase, resource as CmsPublicResource, query);
    return ok(res.items, res.meta, 200, {
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    });
  } catch (err) {
    return fail(err, "Failed to load CMS content.");
  }
}
