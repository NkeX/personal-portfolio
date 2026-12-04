import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { randomUUID } from "node:crypto";
import process from "node:process";
import { URL } from "node:url";
import { parseEnv } from "node:util";
import { createClient } from "@supabase/supabase-js";

const chunks = [];
for await (const chunk of process.stdin) chunks.push(chunk);
const settings = parseEnv(Buffer.concat(chunks).toString());
const endpoint = URL.parse(settings.API_URL ?? "");
assert.ok(endpoint && ["127.0.0.1", "localhost", "[::1]"].includes(endpoint.hostname), "Use an isolated local stack");
assert.ok(settings.PUBLISHABLE_KEY?.startsWith("sb_publishable_"), "A local publishable key is required");
assert.ok(settings.SECRET_KEY, "The local setup key is required");

const options = { auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false } };
const setup = createClient(endpoint.origin, settings.SECRET_KEY, options);
const anonymous = createClient(endpoint.origin, settings.PUBLISHABLE_KEY, options);
const standard = createClient(endpoint.origin, settings.PUBLISHABLE_KEY, options);

const visibleId = randomUUID();
const hiddenId = randomUUID();
const publishedId = randomUUID();
const draftId = randomUUID();
const position = "Local test entry";
const experience = { position, start_date: "2025-01-01", is_current: true };
const projects = [publishedId, draftId];
const skillIds = [visibleId, hiddenId];

function success(result, label) {
  assert.ok(!result.error, label);
  return result.data;
}

async function listIds(client, table, ids) {
  const rows = success(await client.from(table).select("id").in("id", ids), `Read ${table}`);
  return rows.map(({ id }) => id);
}

async function denyChanges(client, table, id, fields) {
  const updated = await client.from(table).update(fields).eq("id", id).select("id");
  assert.ok(updated.error || updated.data?.length === 0, `Reject ${table} update`);
  const deleted = await client.from(table).delete().eq("id", id).select("id");
  assert.ok(deleted.error || deleted.data?.length === 0, `Reject ${table} delete`);
  assert.deepEqual(await listIds(setup, table, [id]), [id], `Preserve ${table} row`);
}

const existing = success(await setup.from("about_profile").select("id"), "Check local profile");
assert.equal(existing.length, 0, "Start with an empty about_profile in the isolated local stack");

let userId;
let profileCreated = false;
try {
  const email = `about-test-${randomUUID()}@example.com`;
  const password = randomUUID();
  const created = success(await setup.auth.admin.createUser({ email, password, email_confirm: true }), "Create local test user");
  userId = created.user.id;
  success(await standard.auth.signInWithPassword({ email, password }), "Authenticate local test user");

  for (const client of [anonymous, standard]) {
    const inserted = await client.from("about_profile").insert({ display_name: "Denied profile" }).select("id");
    if (inserted.data?.length) profileCreated = true;
    assert.ok(inserted.error, "Reject profile insert before the singleton exists");
  }

  success(await setup.from("about_profile").insert({ display_name: "Local test profile" }), "Create draft profile");
  profileCreated = true;
  success(await setup.from("about_skills").insert([
    { id: visibleId, name: "Visible test skill", category: "primary_language", is_visible: true },
    { id: hiddenId, name: "Hidden test skill", category: "other_language", is_visible: false },
  ]), "Create local skills");
  success(await setup.from("work_experience").insert([
    { ...experience, id: publishedId, status: "published" },
    { ...experience, id: draftId, status: "draft" },
  ]), "Create local experience");

  for (const client of [anonymous, standard]) {
    assert.deepEqual(await listIds(client, "about_profile", [1]), []);
    assert.deepEqual(await listIds(client, "about_skills", skillIds), [], "Visible skills require a published profile");
    assert.deepEqual(await listIds(client, "work_experience", projects), [publishedId]);
  }

  success(await setup.from("about_profile").update({ status: "published" }).eq("id", 1), "Publish local test profile");
  for (const client of [anonymous, standard]) {
    assert.deepEqual(await listIds(client, "about_profile", [1]), [1]);
    assert.deepEqual(await listIds(client, "about_skills", skillIds), [visibleId]);
    assert.deepEqual(await listIds(client, "work_experience", projects), [publishedId]);

    const skillId = randomUUID();
    skillIds.push(skillId);
    const skill = await client.from("about_skills").insert({ id: skillId, name: "Denied", category: "other" });
    assert.ok(skill.error, "Reject skill insert");
    const workId = randomUUID();
    projects.push(workId);
    const work = await client.from("work_experience").insert({ id: workId, ...experience });
    assert.ok(work.error, "Reject experience insert");

    await denyChanges(client, "about_profile", 1, { display_name: "Denied update" });
    await denyChanges(client, "about_skills", visibleId, { name: "Denied update" });
    await denyChanges(client, "work_experience", publishedId, { position: "Denied update" });
  }

  success(await setup.from("about_profile").update({ status: "draft" }).eq("id", 1), "Unpublish local test profile");
  success(await setup.from("work_experience").update({ status: "draft" }).eq("id", publishedId), "Unpublish local experience");
  for (const client of [anonymous, standard]) {
    assert.deepEqual(await listIds(client, "about_profile", [1]), []);
    assert.deepEqual(await listIds(client, "about_skills", skillIds), []);
    assert.deepEqual(await listIds(client, "work_experience", projects), []);
  }

  process.stdout.write("Local Supabase About API policy checks passed.\n");
} finally {
  const cleanup = await Promise.all([
    setup.from("work_experience").delete().in("id", projects),
    profileCreated ? setup.from("about_profile").delete().eq("id", 1) : { error: null },
    userId ? setup.auth.admin.deleteUser(userId) : { error: null },
  ]);
  assert.ok(cleanup.every(({ error }) => !error), "Local test fixture cleanup failed");
}
