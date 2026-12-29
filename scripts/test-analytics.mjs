import assert from "node:assert/strict";
import test from "node:test";
import { dayStart, localDay, shiftDay } from "../src/lib/analytics/days.ts";
import { isOwnerTicket, signOwnerTicket } from "../src/lib/analytics/owner-ticket.ts";
import { browserDetails, identifyNetwork, identifyVisitor, visitorLocation } from "../src/lib/analytics/visitor.ts";

const visitor = (ip, agent = "Safari", day = "2026-12-29") => identifyVisitor("secret", day, ip, agent);

test("days begin at midnight in Tallinn", () => {
  assert.equal(localDay(Date.parse("2026-12-28T21:59:59Z")), "2026-12-28");
  assert.equal(localDay(Date.parse("2026-12-28T22:00:00Z")), "2026-12-29");
  assert.equal(dayStart("2026-12-29").toISOString(), "2026-12-28T22:00:00.000Z");
  assert.equal(dayStart("2026-07-01").toISOString(), "2026-06-30T21:00:00.000Z");
});

test("days keep their length when the clocks change", () => {
  const hours = (day) => (dayStart(shiftDay(day, 1)) - dayStart(day)) / 3_600_000;
  assert.equal(hours("2027-03-28"), 23);
  assert.equal(hours("2026-10-25"), 25);
  assert.equal(shiftDay("2027-01-01", -1), "2026-12-31");
});

test("a visitor is a browser on a network for one day", () => {
  assert.equal(visitor("192.0.2.1"), visitor("192.0.2.1"));
  assert.notEqual(visitor("192.0.2.1"), visitor("192.0.2.1", "Firefox"));
  assert.notEqual(visitor("192.0.2.1"), visitor("192.0.2.2"));
  assert.notEqual(visitor("192.0.2.1"), visitor("192.0.2.1", "Safari", "2026-12-30"));
  assert.match(visitor("192.0.2.1"), /^[0-9a-f]{16}$/);
});

test("only the network half of an IPv6 address counts", () => {
  assert.equal(visitor("2001:db8:1:2:aaaa::1"), visitor("2001:db8:1:2:bbbb:cccc:dddd:eeee"));
  assert.equal(visitor("2001:db8::1"), visitor("2001:db8:0:0:5::"));
  assert.notEqual(visitor("2001:db8:1:2::1"), visitor("2001:db8:1:3::1"));
});

test("a network is recognised in every browser and on every day", () => {
  assert.equal(identifyNetwork("secret", "2001:db8:1:2::1"), identifyNetwork("secret", "2001:db8:1:2:3::4"));
  assert.notEqual(identifyNetwork("secret", "192.0.2.1"), identifyNetwork("secret", "192.0.2.2"));
  assert.notEqual(identifyNetwork("secret", "192.0.2.1"), identifyNetwork("other", "192.0.2.1"));
});

test("an owner ticket is short-lived and cannot be made up", () => {
  const ticket = signOwnerTicket("secret", 1_798_000_000_000);
  assert.equal(isOwnerTicket("secret", ticket, 1_798_000_060_000), true);
  assert.equal(isOwnerTicket("secret", ticket, 1_798_000_600_001), false);
  assert.equal(isOwnerTicket("other", ticket, 1_798_000_060_000), false);
  assert.equal(isOwnerTicket("secret", null), false);
});

test("the country comes from the host", () => {
  const headers = new globalThis.Headers({ "x-country": "FI" });
  assert.equal(visitorLocation(headers, true).country, null);
  globalThis.Netlify = { context: { geo: { country: { code: "EE" } } } };
  assert.equal(visitorLocation(headers, true).country, "EE");
  globalThis.Netlify = { context: null };
  assert.equal(visitorLocation(headers, true).country, "FI");
  delete globalThis.Netlify;
});

test("automated browsers are left out", () => {
  assert.equal(browserDetails("Mozilla/5.0 HeadlessChrome/140.0.0.0 Safari/537.36"), null);
  assert.equal(browserDetails("Mozilla/5.0 (compatible; Googlebot/2.1)"), null);
});
