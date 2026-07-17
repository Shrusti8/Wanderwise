const budgetLabels = { 1: "Low", 2: "Medium", 3: "High" };

// Live-update the little value tags next to each slider as the user drags them.
const sliderIds = ["duration", "budget", "crowd_level", "adventure_level", "relaxation_level"];

sliderIds.forEach((id) => {
  const slider = document.getElementById(id);
  const valueTag = document.getElementById(`${id}-value`);
  slider.addEventListener("input", () => {
    valueTag.textContent = id === "budget" ? budgetLabels[slider.value] : slider.value;
  });
});

async function recommendPlaces() {
  const btn = document.getElementById("find-btn");
  const resultsEl = document.getElementById("results");

  const payload = {
    duration: Number(document.getElementById("duration").value),
    budget: Number(document.getElementById("budget").value),
    crowd_level: Number(document.getElementById("crowd_level").value),
    adventure_level: Number(document.getElementById("adventure_level").value),
    relaxation_level: Number(document.getElementById("relaxation_level").value),
  };

  btn.disabled = true;
  btn.textContent = "Calculating...";

  try {
    // Note: no scoring logic here. The browser just sends the
    // preference vector; the server computes cosine similarity
    // and returns the already-ranked top 3.
    const response = await fetch("/recommend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) throw new Error(`Server responded with ${response.status}`);

    const top3 = await response.json();
    renderResults(top3);
  } catch (err) {
    resultsEl.innerHTML = `<p class="placeholder">⚠️ Could not reach the server: ${err.message}</p>`;
  } finally {
    btn.disabled = false;
    btn.textContent = "Find My Matches";
  }
}

function renderResults(places) {
  const resultsEl = document.getElementById("results");

  if (!places.length) {
    resultsEl.innerHTML = `<p class="placeholder">No destinations found. Try adjusting your preferences.</p>`;
    return;
  }

  resultsEl.innerHTML = places
    .map(
      (place) => `
      <div class="card">
        <div class="card-top">
          <h3>${place.name}</h3>
          <span class="score">${place.score}% match</span>
        </div>
        <p class="category">${place.category}</p>
        <p class="desc">${place.description}</p>
        <div class="score-bar-track">
          <div class="score-bar-fill" style="width: ${place.score}%"></div>
        </div>
      </div>
    `
    )
    .join("");
}
