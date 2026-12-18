import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createApp } from "../server.js";

async function withServer(savedJobsPath, run) {
  const server = createApp({ savedJobsPath });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    await run(base);
  } finally {
    await new Promise((resolve, reject) => server.close((err) => err ? reject(err) : resolve()));
  }
}

test("saved jobs can be created, listed, deduplicated, removed, and persist", async () => {
  const dir = await mkdtemp(join(tmpdir(), "job-board-saved-"));
  const savedJobsPath = join(dir, "saved-jobs.json");
  try {
    await withServer(savedJobsPath, async (base) => {
      let response = await fetch(`${base}/api/saved`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jobId: "j1" }),
      });
      assert.equal(response.status, 200);
      assert.equal((await response.json()).id, "j1");

      await fetch(`${base}/api/saved`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jobId: "j1" }),
      });
      response = await fetch(`${base}/api/saved`);
      assert.deepEqual((await response.json()).map((job) => job.id), ["j1"]);
    });

    await withServer(savedJobsPath, async (base) => {
      let response = await fetch(`${base}/api/saved`);
      assert.deepEqual((await response.json()).map((job) => job.id), ["j1"]);

      response = await fetch(`${base}/api/saved/j1`, { method: "DELETE" });
      assert.equal(response.status, 204);
      response = await fetch(`${base}/api/saved`);
      assert.deepEqual(await response.json(), []);
    });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("invalid saved job requests return clear errors", async () => {
  const dir = await mkdtemp(join(tmpdir(), "job-board-saved-"));
  try {
    await withServer(join(dir, "saved-jobs.json"), async (base) => {
      let response = await fetch(`${base}/api/saved`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jobId: "unknown" }),
      });
      assert.equal(response.status, 404);
      assert.match((await response.json()).error, /Unknown job id/);

      response = await fetch(`${base}/api/saved`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({}),
      });
      assert.equal(response.status, 400);
      assert.match((await response.json()).error, /jobId/);
    });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
