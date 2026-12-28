import { isProjectAssetPath, maxProjectAssetBytes, projectAssetBucket, projectAssetTypes } from "@/lib/projects/assets";
import { createPublicSupabaseClient } from "@/lib/supabase/public-client";

// Every upload gets a new file name, so a published image never changes under its URL.
const published = {
  "Cache-Control": "public, max-age=86400",
  "Netlify-CDN-Cache-Control": "public, durable, s-maxage=3600, stale-while-revalidate=604800",
  "X-Content-Type-Options": "nosniff",
};

function unavailable(status: number) {
  return new Response(null, { status, headers: { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
}

export async function GET(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  if (path.length !== 4 || path.some((part) => part.includes("/"))) return unavailable(404);

  const key = path.join("/");
  if (!isProjectAssetPath(key)) return unavailable(404);

  try {
    const client = createPublicSupabaseClient();
    const [{ data: project, error: projectError }, { data, error }] = await Promise.all([
      client
        .from("projects")
        .select("cover_image,gallery")
        .eq("id", path[1])
        .eq("status", "published")
        .abortSignal(request.signal)
        .maybeSingle(),
      client.storage
        .from(projectAssetBucket)
        .download(key, { cacheNonce: crypto.randomUUID() }, { signal: request.signal }),
    ]);

    if (projectError) return unavailable(503);
    if (!project) return unavailable(404);

    const referenced = path[2] === "cover"
      ? project.cover_image === key
      : Array.isArray(project.gallery) && project.gallery.some((image) =>
        image && typeof image === "object" && !Array.isArray(image) && image.path === key);
    if (!referenced) return unavailable(404);

    if (error) {
      if (error.status && [400, 403, 404].includes(error.status)) {
        return unavailable(404);
      }
      return unavailable(503);
    }

    if (!projectAssetTypes.has(data.type) || data.size === 0 || data.size > maxProjectAssetBytes) {
      return unavailable(404);
    }

    return new Response(data, { headers: { ...published, "Content-Type": data.type, "Content-Length": String(data.size) } });
  } catch {
    return unavailable(503);
  }
}
