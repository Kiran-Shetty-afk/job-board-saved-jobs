// A small job board: a JSON API and one page. Run with `npm start`.
import { createServer } from "node:http";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { loadJobs, searchJobs, findJob } from "./lib/jobs.js";

const PORT = Number(process.env.PORT ?? 3000);

function sendJson(res, status, body) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}

export function createApp({ savedJobsPath = new URL("./saved-jobs.json", import.meta.url) } = {}) {
  // Serialize writes so simultaneous save requests cannot overwrite each other.
  let writeQueue = Promise.resolve();
  async function readSavedIds() {
    try {
      return JSON.parse(await readFile(savedJobsPath, "utf8"));
    } catch (err) {
      if (err.code === "ENOENT") return [];
      throw err;
    }
  }
  function updateSavedIds(update) {
    const operation = writeQueue.then(async () => {
      const ids = await readSavedIds();
      const nextIds = update(ids);
      const filePath = typeof savedJobsPath === "string" ? savedJobsPath : fileURLToPath(savedJobsPath);
      await mkdir(dirname(filePath), { recursive: true });
      await writeFile(filePath, `${JSON.stringify(nextIds, null, 2)}\n`);
      return nextIds;
    });
    writeQueue = operation.catch(() => {});
    return operation;
  }

  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", "http://localhost");
      if (req.method === "GET" && url.pathname === "/api/jobs") {
        const jobs = await loadJobs();
        return sendJson(res, 200, searchJobs(jobs, url.searchParams.get("q")));
      }
      if (req.method === "GET" && url.pathname === "/api/saved") {
        const [ids, jobs] = await Promise.all([readSavedIds(), loadJobs()]);
        return sendJson(res, 200, ids.map((id) => findJob(jobs, id)).filter(Boolean));
      }
      if (req.method === "POST" && url.pathname === "/api/saved") {
        let body;
        try {
          let raw = "";
          for await (const chunk of req) raw += chunk;
          body = JSON.parse(raw);
        } catch {
          return sendJson(res, 400, { error: "Request body must be valid JSON" });
        }
        if (typeof body?.jobId !== "string" || !body.jobId.trim()) {
          return sendJson(res, 400, { error: "jobId must be a non-empty string" });
        }
        const jobs = await loadJobs();
        const job = findJob(jobs, body.jobId);
        if (!job) return sendJson(res, 404, { error: `Unknown job id: ${body.jobId}` });
        await updateSavedIds((ids) => ids.includes(job.id) ? ids : [...ids, job.id]);
        return sendJson(res, 200, job);
      }
      const deleteMatch = url.pathname.match(/^\/api\/saved\/([^/]+)$/);
      if (req.method === "DELETE" && deleteMatch) {
        const jobId = decodeURIComponent(deleteMatch[1]);
        await updateSavedIds((ids) => ids.filter((id) => id !== jobId));
        res.writeHead(204);
        return res.end();
      }
      if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/app.js")) {
        const file = url.pathname === "/" ? "index.html" : "app.js";
        const type = file.endsWith(".html") ? "text/html" : "text/javascript";
        const body = await readFile(new URL(`./public/${file}`, import.meta.url));
        res.writeHead(200, { "content-type": `${type}; charset=utf-8` });
        return res.end(body);
      }
      sendJson(res, 404, { error: "Not found" });
    } catch (err) {
      console.error(err);
      sendJson(res, 500, { error: "Something went wrong" });
    }
  });
}

// Started directly (npm start), not imported by a test.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createApp().listen(PORT, () => console.log(`Job board on http://localhost:${PORT}`));
}
