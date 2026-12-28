import assert from "node:assert/strict";
import test from "node:test";
import { trailerUrl, youtubeId } from "../src/lib/projects/trailer.ts";

const id = "aqz-KE-bpKQ";

test("reads the video ID from common YouTube links", () => {
  for (const link of [
    `https://www.youtube.com/watch?v=${id}`, `https://youtube.com/watch?list=x&v=${id}&t=10s`, `https://youtu.be/${id}?si=abc`,
    `https://m.youtube.com/watch?v=${id}`, `https://www.youtube.com/shorts/${id}`, `https://www.youtube.com/embed/${id}`,
    `https://www.youtube.com/live/${id}?feature=share`, trailerUrl(id),
  ]) assert.equal(youtubeId(link), id, link);
});

test("rejects other sites and malformed links", () => {
  for (const link of [
    null, undefined, "", "text", id, `https://evil.example/watch?v=${id}`, `https://youtube.com.evil.example/watch?v=${id}`,
    "https://youtu.be/short", "https://www.youtube.com/@channel", "https://www.youtube.com/", `javascript:${id}`,
  ]) assert.equal(youtubeId(link), null, String(link));
});
