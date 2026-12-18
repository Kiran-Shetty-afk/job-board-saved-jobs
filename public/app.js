const list = document.getElementById("jobs");
const search = document.getElementById("search");
const savedList = document.getElementById("saved-jobs");

function jobLabel(job) {
  return `${job.title} at ${job.company}, ${job.location}. Rs ${job.stipend.toLocaleString("en-IN")} a month.`;
}

async function refreshSaved() {
  const res = await fetch("/api/saved");
  const jobs = await res.json();
  savedList.replaceChildren();
  for (const job of jobs) {
    const li = document.createElement("li");
    li.append(document.createTextNode(jobLabel(job)));
    const button = document.createElement("button");
    button.textContent = "Remove";
    button.addEventListener("click", async () => {
      await fetch(`/api/saved/${encodeURIComponent(job.id)}`, { method: "DELETE" });
      await refreshSaved();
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
    button.textContent = "Save";
    button.addEventListener("click", async () => {
      const saved = await fetch("/api/saved", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jobId: job.id }),
      });
      if (!saved.ok) return;
      await refreshSaved();
    });
    li.append(button);
    list.append(li);
  }
}

search.addEventListener("input", () => show(search.value));
show();
refreshSaved();
