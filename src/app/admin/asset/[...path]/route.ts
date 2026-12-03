import { getAdminSession } from "@/lib/admin/auth";
import { isProjectAssetPath, maxProjectAssetBytes, projectAssetBucket, projectAssetTypes } from "@/lib/projects/assets";

const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

export async function GET(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const client = await getAdminSession();
  const { path } = await params;
  const key = path.join("/");
  if (!client || path.length !== 4 || path.some((part) => part.includes("/")) || !isProjectAssetPath(key)) {
    return new Response(null, { status: 404, headers });
  }

  const { data, error } = await client.storage.from(projectAssetBucket)
    .download(key, { cacheNonce: crypto.randomUUID() }, { signal: request.signal });
  if (error || !data || !projectAssetTypes.has(data.type) || data.size === 0 || data.size > maxProjectAssetBytes) {
    return new Response(null, { status: 404, headers });
  }
  return new Response(data, { headers: { ...headers, "Content-Type": data.type, "Content-Length": String(data.size) } });
}
