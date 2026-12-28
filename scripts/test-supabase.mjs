import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { randomUUID } from "node:crypto";
import { URL } from "node:url";
import { parseEnv } from "node:util";
import process from "node:process";
import { createClient } from "@supabase/supabase-js";

const input = [];
for await (const chunk of process.stdin) input.push(chunk);
const settings = parseEnv(Buffer.concat(input).toString());
const endpoint = URL.parse(settings.API_URL ?? "");
assert.ok(endpoint && ["127.0.0.1", "localhost", "[::1]"].includes(endpoint.hostname), "Use an isolated local Supabase stack");
assert.ok(settings.PUBLISHABLE_KEY?.startsWith("sb_publishable_"), "A local publishable key is required");
assert.ok(settings.SECRET_KEY, "The local setup key is required for test fixtures");

const options = { auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false } };
const setup = createClient(endpoint.origin, settings.SECRET_KEY, options);
const anonymous = createClient(endpoint.origin, settings.PUBLISHABLE_KEY, options);
const standard = createClient(endpoint.origin, settings.PUBLISHABLE_KEY, options);

const publicId = randomUUID();
const draftId = randomUUID();
const neighbourId = randomUUID();
const testProjectIds = [publicId, draftId, neighbourId];
const publicCover = `projects/${publicId}/cover/test.png`;
const publicGallery = `projects/${publicId}/gallery/test.png`;
const draftCover = `projects/${draftId}/cover/test.png`;
const orphan = `projects/${publicId}/cover/orphan.png`;
const deniedUpload = `projects/${publicId}/gallery/denied.png`;
const objectPaths = [publicCover, publicGallery, draftCover, orphan, deniedUpload];
const bucket = "portfolio-projects";
const pixel = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a0o4AAAAASUVORK5CYII=", "base64");
const fileOptions = { contentType: "image/png", cacheControl: "0" };

function success(result, label) {
  assert.ok(!result.error, label);
  return result.data;
}

async function checkWriteDenial(client) {
  const unexpectedId = randomUUID();
  testProjectIds.push(unexpectedId);
  const inserted = await client.from("projects").insert({
    id: unexpectedId,
    title: "Test denied project",
    slug: `test-denied-${unexpectedId}`,
    short_description: "Only used in the isolated API test",
  });
  assert.ok(inserted.error, "Project insert is denied");
  const updated = await client.from("projects").update({ title: "Unexpected edit" }).eq("id", publicId).select("id");
  assert.ok(updated.error || updated.data?.length === 0, "Project update is denied");
  const deleted = await client.from("projects").delete().eq("id", publicId).select("id");
  assert.ok(deleted.error || deleted.data?.length === 0, "Project deletion is denied");
  const surviving = success(await setup.from("projects").select("title").eq("id", publicId).single(), "Read test row after denied edits");
  assert.equal(surviving.title, "Test published project");
}

async function checkStorageDenial(client) {
  const storage = client.storage.from(bucket);
  assert.ok((await storage.upload(deniedUpload, pixel, fileOptions)).error, "Upload is denied");
  assert.ok((await storage.update(publicCover, pixel, fileOptions)).error, "Update is denied");
  const removed = await storage.remove([publicCover]);
  assert.ok(removed.error || removed.data?.length === 0, "Deletion is denied");
  success(await setup.storage.from(bucket).download(publicCover), "The original object still exists");
  assert.ok((await storage.download(draftCover)).error, "Draft image is denied");
  assert.ok((await storage.download(orphan)).error, "Unreferenced image is denied");
  assert.ok((await storage.createSignedUrl(publicCover, 30)).error, "Signed URL creation is denied");
  const listed = await storage.list(`projects/${publicId}/cover`);
  assert.ok(listed.error || listed.data?.length === 0, "Bucket enumeration is denied");
}

async function checkOrder(expected, label) {
  const rows = success(await anonymous.from("projects").select("id").in("id", testProjectIds)
    .order("sort_order", { ascending: false }), "Read the project order");
  assert.deepEqual(rows.map(({ id }) => id), expected, label);
}

async function checkMoves() {
  const read = async () => success(await setup.from("projects").select("updated_at").eq("id", publicId).single(), "Read the revision");
  const revision = await read();
  await checkOrder([neighbourId, publicId], "A new project starts at the top");
  assert.ok((await anonymous.rpc("move_project", { p_id: publicId, p_up: true })).error, "Anonymous move is denied");
  assert.equal(success(await standard.rpc("move_project", { p_id: publicId, p_up: true }), "Move as an ordinary account"), false);
  await checkOrder([neighbourId, publicId], "Denied moves keep the order");
  assert.equal(success(await setup.rpc("move_project", { p_id: publicId, p_up: true }), "Move up"), true);
  await checkOrder([publicId, neighbourId], "The project moved above its neighbour");
  assert.equal(success(await setup.rpc("move_project", { p_id: publicId, p_up: true }), "Move past the top"), false);
  assert.equal(success(await setup.rpc("move_project", { p_id: draftId, p_up: false }), "Move a draft"), false);
  assert.deepEqual(await read(), revision, "Moving keeps the revision");
}

let userId;
try {
  const email = `portfolio-test-${randomUUID()}@example.com`;
  const password = randomUUID();
  const created = success(await setup.auth.admin.createUser({ email, password, email_confirm: true }), "Create local test user");
  userId = created.user.id;
  success(await standard.auth.signInWithPassword({ email, password }), "Authenticate local test user");

  success(await setup.from("projects").insert([
    {
      id: publicId, title: "Test published project", slug: `test-published-${publicId}`,
      short_description: "Only used in the isolated API test", status: "published",
      cover_image: publicCover, gallery: [{ path: publicGallery, alt: "Test gallery image" }],
    },
    {
      id: draftId, title: "Test draft project", slug: `test-draft-${draftId}`,
      short_description: "Only used in the isolated API test", cover_image: draftCover, gallery: [], status: "draft",
    },
    {
      id: neighbourId, title: "Test neighbour project", slug: `test-neighbour-${neighbourId}`,
      short_description: "Only used in the isolated API test", cover_image: null, gallery: [], status: "published",
    },
  ]), "Create local test rows");

  for (const path of [publicCover, publicGallery, draftCover, orphan]) {
    success(await setup.storage.from(bucket).upload(path, pixel, fileOptions), "Create a local test image");
  }

  for (const client of [anonymous, standard]) {
    const rows = success(await client.from("projects").select("id").in("id", [publicId, draftId]), "Read public projects");
    assert.deepEqual(rows.map(({ id }) => id), [publicId]);
    success(await client.storage.from(bucket).download(publicCover), "Read the published cover");
    success(await client.storage.from(bucket).download(publicGallery), "Read the published gallery image");
    await checkWriteDenial(client);
    await checkStorageDenial(client);
  }

  await checkMoves();

  const publicUrl = anonymous.storage.from(bucket).getPublicUrl(publicCover).data.publicUrl;
  assert.ok(!(await globalThis.fetch(publicUrl, { cache: "no-store" })).ok, "The public bucket endpoint is blocked");

  success(await setup.from("projects").update({ status: "draft" }).eq("id", publicId), "Unpublish the local test project");
  for (const client of [anonymous, standard]) {
    const rows = success(await client.from("projects").select("id").eq("id", publicId), "Check the unpublished project");
    assert.deepEqual(rows, []);
    assert.ok((await client.storage.from(bucket).download(publicCover)).error, "Unpublished cover is inaccessible");
    assert.ok((await client.storage.from(bucket).download(publicGallery)).error, "Unpublished gallery image is inaccessible");
  }
  process.stdout.write("Local Supabase API policy checks passed.\n");
} finally {
  const cleanup = await Promise.all([
    setup.storage.from(bucket).remove(objectPaths),
    setup.from("projects").delete().in("id", testProjectIds),
    userId ? setup.auth.admin.deleteUser(userId) : { error: null },
  ]);
  assert.ok(cleanup.every(({ error }) => !error), "Local test fixture cleanup failed");
}
