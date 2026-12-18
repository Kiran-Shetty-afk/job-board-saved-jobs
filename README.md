# Job board starter

A small job board for an insiderOne work sample. It is made up: the jobs and
companies are not real.

## Run it

You need Node 20 or newer. There are no packages to install.

```
npm start      # then open http://localhost:3000
npm test       # runs the tests in test/
```

## What is here

- `server.js`: the web server. `GET /api/jobs?q=` lists jobs, `GET /` serves the page.
- `lib/jobs.js`: reading and searching the jobs. Pure functions.
- `jobs.json`: the jobs.
- `public/`: the page and its script.
- `test/`: tests, using Node's built-in test runner.

## Saved jobs feature

Jobs can be saved from the list, viewed in the Saved jobs section, and removed.
The API stores job IDs in `saved-jobs.json`, so saved jobs remain after a server
or page restart. Repeated saves keep one copy, and unknown IDs return a clear
404 error. No packages are needed.

Run with Node 20 or newer using `npm start`, then open http://localhost:3000.
Run the tests with `npm test`.

One decision: the JSON file stores job IDs rather than copies of job details.
That keeps saved entries in sync with the current job listing.

Next, I would add clearer feedback in the page when saving fails or a job is
already saved.

Tool use: OpenAI Codex assisted with the saved-jobs API, page controls, tests,
and this README. I reviewed the changes and ran the full test suite.
