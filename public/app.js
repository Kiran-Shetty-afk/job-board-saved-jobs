const list = document.getElementById("jobs");
const search = document.getElementById("search");
const savedList = document.getElementById("saved-jobs");
const status = document.getElementById("status");
const savedIds = new Set();

function jobLabel(job) {
  return `${job.title} at ${job.company}, ${job.location}. Rs ${job.stipend.toLocaleString("en-IN")} a month.`;
}

async function refreshSaved() {
  const res = await fetch("/api/saved");
  if (!res.ok) throw new Error("Could not load saved jobs.");
  const jobs = await res.json();
  savedIds.clear();
  for (const job of jobs) savedIds.add(job.id);
  savedList.replaceChildren();
  for (const job of jobs) {
    const li = document.createElement("li");
    li.append(document.createTextNode(jobLabel(job)));
    const button = document.createElement("button");
    button.textContent = "Remove";
    button.addEventListener("click", async () => {
      try {
        const response = await fetch(`/api/saved/${encodeURIComponent(job.id)}`, { method: "DELETE" });
        if (!response.ok) throw new Error();
        status.textContent = `${job.title} removed from saved jobs.`;
        await refreshSaved();
        await show(search.value);
      } catch {
        status.textContent = "Could not remove this job. Please try again.";
      }
    });
    li.append(button);
    savedList.append(li);
  }
}

async function show(query = "") {
  const res = await fetch(`/api/jobs?q=${encodeURIComponent(query)}`);
  const jobs = await res.json();
  list.innerHTML = "";
  for (const job of jobs) {
    const li = document.createElement("li");
    li.append(document.createTextNode(jobLabel(job)));
    const button = document.createElement("button");
    button.textContent = savedIds.has(job.id) ? "Saved" : "Save";
    button.disabled = savedIds.has(job.id);
    button.addEventListener("click", async () => {
      try {
        const saved = await fetch("/api/saved", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ jobId: job.id }),
        });
        if (!saved.ok) throw new Error();
        status.textContent = `${job.title} saved.`;
        await refreshSaved();
        await show(search.value);
      } catch {
        status.textContent = "Could not save this job. Please try again.";
      }
    });
    li.append(button);
    list.append(li);
  }
}

search.addEventListener("input", () => show(search.value));
refreshSaved().then(() => show()).catch(() => {
  status.textContent = "Could not load saved jobs. Please reload the page.";
  show();
});
