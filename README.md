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

Each job has a Save button, and the Saved jobs section shows saved jobs with a
Remove button. Saved jobs are marked in the list, and the page reports whether
a save or removal succeeded. The API supports `POST /api/saved` with a `jobId`,
`GET /api/saved`, and `DELETE /api/saved/:jobId`. It stores IDs in
`saved-jobs.json`, so saved jobs remain after a page reload or server restart.
Saving the same job again keeps a single entry. An unknown job ID returns a
clear 404 response, and an invalid request returns a 400 response.

### Run and test

Use Node 20 or newer; no packages need installing. Start the app with
`npm start` and open http://localhost:3000. Run `npm test` to execute the
built-in Node test suite.

The API tests check save and list behavior, duplicate saves, removal, data
surviving a server restart, and clear errors for unknown jobs and invalid
requests. They use temporary JSON files so they do not change the app's saved
jobs.

### Design decision

The JSON file stores job IDs rather than copies of job details. The saved list
can then use the current job records, which avoids showing stale titles or
company information if a job is updated. A JSON file keeps storage simple for
this small app and avoids adding a database or dependencies.

### Next step

I would add browser level tests for the save and remove buttons, including the
feedback shown to users. The current tests cover the API and persistence but do
not automate a browser.

Tool use: OpenAI Codex assisted with the saved-jobs API, page controls, tests,
and this README. I reviewed the changes and ran the full test suite.
