let currentType = 'all';
let mapInstance = null;

// Tab Logic
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');
    currentType = e.target.dataset.type;
    
    const query = document.getElementById('search-input').value.trim();
    if (query) triggerSearch(query);
  });
});

// Main Core Logic
document.getElementById('search-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const query = document.getElementById('search-input').value.trim();
  if (query) triggerSearch(query);
});

async function triggerSearch(query) {
  const header = document.getElementById('header');
  const mainContainer = document.getElementById('main-container');
  const catTabs = document.getElementById('category-tabs');
  const resultsList = document.getElementById('results-list');
  const resultsCount = document.getElementById('results-count');
  const aiOverview = document.getElementById('ai-overview-container');
  const sidePanel = document.getElementById('side-panel');
  const mapWrap = document.getElementById('map-wrap');

  // Activate Viewport
  header.classList.add('active');
  mainContainer.style.display = 'grid';
  catTabs.style.display = 'flex';

  // Toggle Map UI
  mapWrap.style.display = (currentType === 'maps') ? 'block' : 'none';
  if (currentType === 'maps') {
    initMap();
  }

  // Loading State
  resultsList.innerHTML = `
    <div class="loading-shimmer" style="animation-delay: 0s"></div>
    <div class="loading-shimmer" style="animation-delay: 0.1s"></div>
    <div class="loading-shimmer" style="animation-delay: 0.2s"></div>
  `;
  resultsCount.innerHTML = `Scanning nodes for query: ${query}...`;
  aiOverview.style.display = 'none';
  sidePanel.style.display = (currentType === 'all') ? 'block' : 'none';

  try {
    // 1. Fetch SerpAPI (The backend now handles maps automatically!)
    const response = await fetch(`http://localhost:8080/api/search?q=${encodeURIComponent(query)}&type=${currentType}`);
    const data = await response.json();

    let speed = (Math.random() * (0.8 - 0.2) + 0.2).toFixed(2);
    resultsCount.innerHTML = `${data.count} signals intercepted in ${speed}s`;
    resultsList.innerHTML = '';

    // 2. Parallel AI Insight (Only for 'all' tab)
    if (data.results.length > 0 && currentType === 'all') {
      aiOverview.style.display = 'block';
      aiOverview.innerHTML = `<div class="ai-header"><div class="ai-icon">⬡</div> Synthesis Stream...</div><div class="ai-content">Analyzing query across digital archives...</div>`;

      document.getElementById('kc-title').innerText = query.charAt(0).toUpperCase() + query.slice(1);
      document.getElementById('kc-snippet').innerText = data.results[0].snippet || "...";

      fetch(`http://localhost:8080/api/ai_overview?q=${encodeURIComponent(query)}`)
        .then(res => res.json())
        .then(aiData => {
          let suggestionHtml = '';
          if (aiData.suggestions && aiData.suggestions.length > 0) {
            suggestionHtml = `<div class="ai-suggestions">
              ${aiData.suggestions.map(s => `<button class="suggestion-chip" onclick="document.getElementById('search-input').value='${s}'; triggerSearch('${s}');">${s}</button>`).join('')}
            </div>`;
          }

          aiOverview.innerHTML = `
            <div class="ai-header">
              <div class="ai-icon">⬢</div>
              <span>INTEL OVERVIEW</span>
            </div>
            <div class="ai-content">${aiData.overview}</div>
            ${suggestionHtml}
          `;
        });
    }

    if (data.results.length === 0) {
       resultsList.innerHTML = `<p style="padding-top:20px; font-size:16px;">System return 0 matches for <b>${query}</b>.</p>`;
       return;
    }

    // 3. Render Sequences
    if (currentType === 'maps') {
      renderMapsResults(data.results);
    } else if (currentType === 'images') {
      resultsList.className = 'images-grid';
      data.results.forEach((result) => {
        const card = document.createElement('a');
        card.className = 'image-card';
        card.href = result.url;
        card.target = '_blank';
        card.innerHTML = `
          <img src="${result.thumbnail}" alt="Visual">
          <div class="image-card-title">${result.title}</div>
        `;
        resultsList.appendChild(card);
      });
    } else {
      resultsList.className = 'results-list';
      data.results.forEach((result) => {
        const card = document.createElement('div');
        card.className = 'result-card';
        const terms = query.toLowerCase().split(' ');
        let snippet = result.snippet || "...";
        terms.forEach(term => { if(term.length > 2) snippet = snippet.replace(new RegExp(`(${term})`, 'gi'), '<span class="highlight">$1</span>'); });
        const thumbHtml = result.thumbnail ? `<img src="${result.thumbnail}" style="width:112px; height:63px; object-fit:cover; border-radius:8px; float:left; margin-right:16px; border: 1px solid #3c4043;"/>` : '';
        let friendlyUrl = result.url.replace(/^https?:\/\//, '').split('/')[0];
        card.innerHTML = `
          <a href="${result.url}" class="result-url" target="_blank">${friendlyUrl}</a>
          <a href="${result.url}" class="result-title" target="_blank">${result.title}</a>
          <div style="margin-top: 2px; overflow: hidden; display: block;">
            ${thumbHtml}
            <div class="result-snippet">${snippet}</div>
          </div>
        `;
        resultsList.appendChild(card);
      });
    }

  } catch (err) {
    resultsList.innerHTML = `<p style="color:#ff5555; padding-top:20px;">System Error: Node Unreachable.</p>`;
  }
}

// ===========================================
// NEW: Maps Feature Logic
// ===========================================

function initMap() {
  if (mapInstance) return; // Only init once
  // Set to center of world initially
  mapInstance = L.map('map').setView([0, 0], 2);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(mapInstance);
}

function renderMapsResults(results) {
  const resultsList = document.getElementById('results-list');
  resultsList.className = 'maps-list';
  
  // Clear old markers if any
  mapInstance.eachLayer((layer) => {
    if (layer instanceof L.Marker) mapInstance.removeLayer(layer);
  });

  const markerBounds = [];

  results.forEach((place) => {
    // 1. Plot on Map
    if (place.lat && place.lng) {
      const marker = L.marker([place.lat, place.lng]).addTo(mapInstance)
        .bindPopup(`<b>${place.title}</b><br>${place.address}`);
      markerBounds.push([place.lat, place.lng]);
    }

    // 2. Add Business Card to List
    const card = document.createElement('div');
    card.className = 'place-card';
    card.innerHTML = `
      <img src="${place.thumbnail || ''}" class="place-img" onerror="this.src='https://placehold.co/80?text=No+Img'">
      <div class="place-info">
        <div class="place-title">${place.title}</div>
        <div class="place-address">${place.address}</div>
        <div class="place-meta">Rating: ${place.rating || 'N/A'} ★</div>
      </div>
    `;
    card.onclick = () => {
      if (place.lat && place.lng) {
        mapInstance.flyTo([place.lat, place.lng], 16);
      }
    };
    resultsList.appendChild(card);
  });

  // Zoom map to fit markers
  if (markerBounds.length > 0) {
    mapInstance.fitBounds(markerBounds, { padding: [50, 50] });
  }
}
