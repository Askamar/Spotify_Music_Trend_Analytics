// Spotify Stats Dashboard Application Logic

// Global State
let allTracksData = [];
let filteredTracksData = [];
let genresList = [];

// Pagination State
let currentPage = 1;
const rowsPerPage = 10;

// Sort State
let currentSortColumn = 'popularity';
let currentSortDirection = 'desc'; // 'asc' or 'desc'

// Chart Instances (to destroy/recreate on updates)
let charts = {
    topTracks: null,
    audioRadar: null,
    genrePie: null,
    scatterCorrelation: null,
    trendsLine: null
};

// Initialize Application
document.addEventListener("DOMContentLoaded", () => {
    loadDataset();
    setupEventListeners();
    loadPowerBIFrame();
});

// Load and Parse CSV Data
function loadDataset() {
    // We parse the data/spotify_tracks.csv file
    Papa.parse("data/spotify_tracks.csv", {
        download: true,
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
        complete: function(results) {
            allTracksData = results.data;
            filteredTracksData = [...allTracksData];
            
            // Extract unique genres
            const genresSet = new Set();
            allTracksData.forEach(track => {
                if (track.genre) genresSet.add(track.genre);
            });
            genresList = Array.from(genresSet).sort();
            
            populateGenreDropdown();
            updateDashboard();
        },
        error: function(err) {
            console.error("Error reading Spotify dataset CSV:", err);
            alert("Could not load dataset. Make sure you generated the CSV file first!");
        }
    });
}

// Setup Event Listeners for Filters and Interactions
function setupEventListeners() {
    // Inputs & Filters
    const artistInput = document.getElementById("filter-artist");
    const genreSelect = document.getElementById("filter-genre");
    const yearMinInput = document.getElementById("filter-year-min");
    const yearMaxInput = document.getElementById("filter-year-max");
    const clearFiltersBtn = document.getElementById("btn-clear-filters");
    const refreshDataBtn = document.getElementById("btn-refresh-data");
    const tableSearchInput = document.getElementById("table-search-input");
    
    // Live filter callbacks
    artistInput.addEventListener("input", filterData);
    genreSelect.addEventListener("change", filterData);
    
    yearMinInput.addEventListener("input", (e) => {
        // Prevent min from exceeding max
        if (parseInt(e.target.value) > parseInt(yearMaxInput.value)) {
            e.target.value = yearMaxInput.value;
        }
        updateYearDisplay();
        filterData();
    });
    
    yearMaxInput.addEventListener("input", (e) => {
        // Prevent max from dropping below min
        if (parseInt(e.target.value) < parseInt(yearMinInput.value)) {
            e.target.value = yearMinInput.value;
        }
        updateYearDisplay();
        filterData();
    });
    
    clearFiltersBtn.addEventListener("click", () => {
        artistInput.value = "";
        genreSelect.value = "All";
        yearMinInput.value = 2018;
        yearMaxInput.value = 2025;
        tableSearchInput.value = "";
        updateYearDisplay();
        filterData();
    });
    
    refreshDataBtn.addEventListener("click", () => {
        loadDataset();
    });
    
    tableSearchInput.addEventListener("input", filterData);
    
    // Sorting Table Headers
    const headers = document.querySelectorAll(".data-table th.sortable");
    headers.forEach(header => {
        header.addEventListener("click", () => {
            const column = header.getAttribute("data-sort");
            if (currentSortColumn === column) {
                currentSortDirection = currentSortDirection === "asc" ? "desc" : "asc";
            } else {
                currentSortColumn = column;
                currentSortDirection = "desc"; // Default to desc for new column
            }
            
            // Update sort icons in table
            headers.forEach(h => {
                const icon = h.querySelector("i");
                if (h.getAttribute("data-sort") === currentSortColumn) {
                    icon.className = currentSortDirection === "asc" ? "fa-solid fa-sort-up" : "fa-solid fa-sort-down";
                } else {
                    icon.className = "fa-solid fa-sort";
                }
            });
            
            sortAndRenderTable();
        });
    });
    
    // Pagination buttons
    document.getElementById("btn-prev-page").addEventListener("click", () => {
        if (currentPage > 1) {
            currentPage--;
            renderTable();
        }
    });
    
    document.getElementById("btn-next-page").addEventListener("click", () => {
        const totalPages = Math.ceil(filteredTracksData.length / rowsPerPage);
        if (currentPage < totalPages) {
            currentPage++;
            renderTable();
        }
    });

    // Navigation Toggling
    const navDashboard = document.getElementById("nav-dashboard");
    const navPowerBI = document.getElementById("nav-powerbi");
    const webView = document.getElementById("web-dashboard-view");
    const powerbiView = document.getElementById("powerbi-view");
    
    navDashboard.addEventListener("click", (e) => {
        e.preventDefault();
        navDashboard.classList.add("active");
        navPowerBI.classList.remove("active");
        webView.classList.remove("hidden");
        powerbiView.classList.add("hidden");
    });
    
    navPowerBI.addEventListener("click", (e) => {
        e.preventDefault();
        navPowerBI.classList.add("active");
        navDashboard.classList.remove("active");
        powerbiView.classList.remove("hidden");
        webView.classList.add("hidden");
        
        loadPowerBIFrame();
    });
    
    // Connect Power BI Action
    document.getElementById("btn-connect-powerbi").addEventListener("click", () => {
        const url = prompt("Please paste your Power BI Public Embed Link (starts with https://app.powerbi.com/view...):");
        if (url) {
            if (url.startsWith("https://app.powerbi.com/view") || url.startsWith("<iframe")) {
                let cleanUrl = url;
                // If they pasted the whole iframe code, extract the src URL
                if (url.startsWith("<iframe")) {
                    const match = url.match(/src="([^"]+)"/);
                    if (match && match[1]) {
                        cleanUrl = match[1];
                    }
                }
                localStorage.setItem("spotify_powerbi_url", cleanUrl);
                loadPowerBIFrame();
            } else {
                alert("Invalid URL. It must be a Power BI public view link (starts with https://app.powerbi.com/view).");
            }
        }
    });
}

// Load the Power BI frame from localStorage if configured
function loadPowerBIFrame() {
    const savedUrl = localStorage.getItem("spotify_powerbi_url");
    const iframe = document.getElementById("powerbi-iframe");
    const placeholder = document.getElementById("powerbi-placeholder");
    
    if (savedUrl) {
        iframe.src = savedUrl;
        iframe.classList.remove("hidden");
        placeholder.classList.add("hidden");
    } else {
        iframe.classList.add("hidden");
        placeholder.classList.remove("hidden");
    }
}

// Populate Genre Selector
function populateGenreDropdown() {
    const genreSelect = document.getElementById("filter-genre");
    // Keep the first "All Genres" option
    genreSelect.innerHTML = '<option value="All">All Genres</option>';
    
    genresList.forEach(genre => {
        const option = document.createElement("option");
        option.value = genre;
        option.textContent = genre;
        genreSelect.appendChild(option);
    });
}

// Update Range Label Display
function updateYearDisplay() {
    const min = document.getElementById("filter-year-min").value;
    const max = document.getElementById("filter-year-max").value;
    document.getElementById("year-range-display").textContent = `${min} - ${max}`;
}

// Core Filtering Logic
function filterData() {
    const artistQuery = document.getElementById("filter-artist").value.toLowerCase().trim();
    const genreQuery = document.getElementById("filter-genre").value;
    const yearMin = parseInt(document.getElementById("filter-year-min").value);
    const yearMax = parseInt(document.getElementById("filter-year-max").value);
    const tableQuery = document.getElementById("table-search-input").value.toLowerCase().trim();
    
    filteredTracksData = allTracksData.filter(track => {
        // Artist search filter
        const matchesArtist = !artistQuery || (track.artists && track.artists.toLowerCase().includes(artistQuery));
        
        // Genre filter
        const matchesGenre = genreQuery === "All" || track.genre === genreQuery;
        
        // Year filter
        const matchesYear = track.release_year >= yearMin && track.release_year <= yearMax;
        
        // Global table search filter
        let matchesTable = true;
        if (tableQuery) {
            const trackName = (track.track_name || "").toString().toLowerCase();
            const artistName = (track.artists || "").toString().toLowerCase();
            const albumName = (track.album_name || "").toString().toLowerCase();
            const genreName = (track.genre || "").toString().toLowerCase();
            matchesTable = trackName.includes(tableQuery) || 
                           artistName.includes(tableQuery) || 
                           albumName.includes(tableQuery) ||
                           genreName.includes(tableQuery);
        }
        
        return matchesArtist && matchesGenre && matchesYear && matchesTable;
    });
    
    currentPage = 1; // Reset to page 1 on filter
    updateDashboard();
}

// Update all components of the dashboard
function updateDashboard() {
    calculateSummaryMetrics();
    updateCharts();
    sortAndRenderTable();
}

// Calculate Summary Cards metrics
function calculateSummaryMetrics() {
    const totalTracks = filteredTracksData.length;
    document.getElementById("metric-total-tracks").textContent = totalTracks.toLocaleString();
    
    if (totalTracks === 0) {
        document.getElementById("metric-top-artist").textContent = "N/A";
        document.getElementById("metric-avg-popularity").textContent = "N/A";
        document.getElementById("metric-avg-dance").textContent = "N/A";
        return;
    }
    
    // Top Artist by sum of streams
    const artistStreams = {};
    let totalPopularity = 0;
    let totalDance = 0;
    
    filteredTracksData.forEach(track => {
        // Stream summation
        const streams = track.streams_millions || 0;
        const artist = track.artists || "Unknown";
        artistStreams[artist] = (artistStreams[artist] || 0) + streams;
        
        // Accumulators for averages
        totalPopularity += track.popularity || 0;
        totalDance += track.danceability || 0;
    });
    
    let topArtistName = "N/A";
    let maxStreams = -1;
    for (const [artist, streams] of Object.entries(artistStreams)) {
        if (streams > maxStreams) {
            maxStreams = streams;
            topArtistName = artist;
        }
    }
    
    const avgPopularity = Math.round(totalPopularity / totalTracks);
    const avgDanceability = (totalDance / totalTracks).toFixed(2);
    
    document.getElementById("metric-top-artist").textContent = topArtistName;
    document.getElementById("metric-avg-popularity").textContent = avgPopularity;
    document.getElementById("metric-avg-dance").textContent = avgDanceability;
}

// Re-render and Sort Table
function sortAndRenderTable() {
    filteredTracksData.sort((a, b) => {
        let valA = a[currentSortColumn];
        let valB = b[currentSortColumn];
        
        // Handle undefined or null
        if (valA === undefined || valA === null) valA = "";
        if (valB === undefined || valB === null) valB = "";
        
        // Case insensitive sorting for strings
        if (typeof valA === 'string') valA = valA.toLowerCase();
        if (typeof valB === 'string') valB = valB.toLowerCase();
        
        if (valA < valB) return currentSortDirection === "asc" ? -1 : 1;
        if (valA > valB) return currentSortDirection === "asc" ? 1 : -1;
        return 0;
    });
    
    renderTable();
}

// Inject rows into the Track Explorer table
function renderTable() {
    const tableBody = document.getElementById("table-body");
    tableBody.innerHTML = "";
    
    const totalRecords = filteredTracksData.length;
    const totalPages = Math.ceil(totalRecords / rowsPerPage);
    
    if (totalRecords === 0) {
        tableBody.innerHTML = `<tr><td colspan="9" style="text-align: center; color: var(--color-text-muted);">No tracks matching the current filters.</td></tr>`;
        document.getElementById("pagination-info").textContent = "Showing 0 to 0 of 0 entries";
        return;
    }
    
    const startIndex = (currentPage - 1) * rowsPerPage;
    const endIndex = Math.min(startIndex + rowsPerPage, totalRecords);
    
    const pageRecords = filteredTracksData.slice(startIndex, endIndex);
    
    pageRecords.forEach(track => {
        const row = document.createElement("tr");
        
        // Sub-elements for progress/features representation
        const dancePercent = Math.round(track.danceability * 100);
        const energyPercent = Math.round(track.energy * 100);
        
        row.innerHTML = `
            <td style="font-weight: 500;">${track.track_name}</td>
            <td class="text-secondary">${track.artists}</td>
            <td class="text-secondary">${track.album_name}</td>
            <td><span class="badge badge-outline">${track.genre}</span></td>
            <td>${track.release_year}</td>
            <td>
                <div class="cell-bar-container" style="width: 80px;">
                    <div class="cell-bar" style="width: ${track.popularity}%;"></div>
                </div>
                <span class="cell-bar-text">${track.popularity}/100</span>
            </td>
            <td>${track.streams_millions.toFixed(1)} M</td>
            <td>
                <div class="cell-bar-container" style="width: 80px;">
                    <div class="cell-bar cell-bar-purple" style="width: ${dancePercent}%;"></div>
                </div>
                <span class="cell-bar-text">${dancePercent}%</span>
            </td>
            <td>
                <div class="cell-bar-container" style="width: 80px;">
                    <div class="cell-bar" style="background: var(--grad-orange); width: ${energyPercent}%;"></div>
                </div>
                <span class="cell-bar-text">${energyPercent}%</span>
            </td>
        `;
        tableBody.appendChild(row);
    });
    
    // Update pagination details
    document.getElementById("pagination-info").textContent = `Showing ${startIndex + 1} to ${endIndex} of ${totalRecords} entries`;
    
    // Enable/disable navigation buttons
    document.getElementById("btn-prev-page").disabled = currentPage === 1;
    document.getElementById("btn-next-page").disabled = currentPage === totalPages || totalPages === 0;
}

// Chart.js Visualizations Controller
function updateCharts() {
    // 1. Top Tracks Bar Chart
    updateTopTracksChart();
    
    // 2. Audio Features Radar Chart
    updateAudioRadarChart();
    
    // 3. Genre Doughnut Chart
    updateGenrePieChart();
    
    // 4. Scatter Plot (Danceability vs. Energy)
    updateScatterChart();
    
    // 5. Line Chart (Trends over Years)
    updateTrendsLineChart();
}

// 1. Chart: Top 10 Streamed Tracks (Horizontal Bar Chart)
function updateTopTracksChart() {
    const ctx = document.getElementById("chart-top-tracks").getContext("2d");
    
    if (charts.topTracks) {
        charts.topTracks.destroy();
    }
    
    // Get top 10 tracks by streams
    const top10 = [...filteredTracksData]
        .sort((a, b) => b.streams_millions - a.streams_millions)
        .slice(0, 10);
        
    const labels = top10.map(t => t.track_name.length > 20 ? t.track_name.substring(0, 17) + "..." : t.track_name);
    const data = top10.map(t => t.streams_millions);
    const hoverTooltips = top10.map(t => `${t.track_name} by ${t.artists}`);
    
    charts.topTracks = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Streams (Millions)',
                data: data,
                backgroundColor: 'rgba(29, 185, 84, 0.75)',
                borderColor: '#1db954',
                borderWidth: 1,
                borderRadius: 4,
                hoverBackgroundColor: 'rgba(30, 215, 96, 0.95)'
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        title: (context) => hoverTooltips[context[0].dataIndex],
                        label: (context) => `Streams: ${context.parsed.x.toFixed(1)}M`
                    }
                }
            },
            scales: {
                x: {
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: '#a1a1aa' }
                },
                y: {
                    grid: { display: false },
                    ticks: { color: '#a1a1aa', font: { family: 'Outfit' } }
                }
            }
        }
    });
}

// 2. Chart: Audio Features Profiler (Radar Chart)
function updateAudioRadarChart() {
    const ctx = document.getElementById("chart-audio-radar").getContext("2d");
    
    if (charts.audioRadar) {
        charts.audioRadar.destroy();
    }
    
    let avgDance = 0, avgEnergy = 0, avgValence = 0, avgAcoustic = 0, avgLive = 0, avgSpeech = 0;
    const len = filteredTracksData.length;
    
    if (len > 0) {
        filteredTracksData.forEach(t => {
            avgDance += t.danceability || 0;
            avgEnergy += t.energy || 0;
            avgValence += t.valence || 0;
            avgAcoustic += t.acousticness || 0;
            avgLive += t.liveness || 0;
            avgSpeech += t.speechiness || 0;
        });
        avgDance /= len;
        avgEnergy /= len;
        avgValence /= len;
        avgAcoustic /= len;
        avgLive /= len;
        avgSpeech /= len;
    }
    
    charts.audioRadar = new Chart(ctx, {
        type: 'radar',
        data: {
            labels: ['Danceability', 'Energy', 'Valence', 'Acousticness', 'Liveness', 'Speechiness'],
            datasets: [{
                label: 'Acoustic Profile',
                data: [avgDance, avgEnergy, avgValence, avgAcoustic, avgLive, avgSpeech],
                backgroundColor: 'rgba(139, 92, 246, 0.25)',
                borderColor: '#8b5cf6',
                borderWidth: 2,
                pointBackgroundColor: '#8b5cf6',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: '#8b5cf6'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                r: {
                    angleLines: { color: 'rgba(255, 255, 255, 0.08)' },
                    grid: { color: 'rgba(255, 255, 255, 0.08)' },
                    pointLabels: { color: '#a1a1aa', font: { family: 'Outfit', size: 11 } },
                    ticks: { display: false },
                    min: 0,
                    max: 1
                }
            }
        }
    });
}

// 3. Chart: Genre Distribution (Doughnut Chart)
function updateGenrePieChart() {
    const ctx = document.getElementById("chart-genre-pie").getContext("2d");
    
    if (charts.genrePie) {
        charts.genrePie.destroy();
    }
    
    const genreCounts = {};
    filteredTracksData.forEach(t => {
        if (t.genre) {
            genreCounts[t.genre] = (genreCounts[t.genre] || 0) + 1;
        }
    });
    
    const labels = Object.keys(genreCounts);
    const data = Object.values(genreCounts);
    
    // Premium color array matching design system gradients
    const colors = [
        '#1db954', // Spotify Green
        '#8b5cf6', // Violet
        '#3b82f6', // Blue
        '#f97316', // Orange
        '#ef4444', // Red
        '#06b6d4', // Cyan
        '#ec4899', // Pink
        '#eab308'  // Yellow
    ];
    
    charts.genrePie = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors.slice(0, labels.length),
                borderColor: '#18181b',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: { color: '#a1a1aa', font: { family: 'Outfit', size: 11 } }
                }
            },
            cutout: '65%'
        }
    });
}

// 4. Chart: Danceability vs. Energy Correlation (Scatter Plot)
function updateScatterChart() {
    const ctx = document.getElementById("chart-scatter-correlation").getContext("2d");
    
    if (charts.scatterCorrelation) {
        charts.scatterCorrelation.destroy();
    }
    
    // Group scatter coordinates by genre for coloring
    const genreGroups = {};
    filteredTracksData.forEach(t => {
        const genre = t.genre || 'Other';
        if (!genreGroups[genre]) {
            genreGroups[genre] = [];
        }
        genreGroups[genre].push({
            x: t.danceability,
            y: t.energy,
            track: t.track_name,
            artist: t.artists
        });
    });
    
    const colors = {
        'Pop': '#1db954',
        'Alternative': '#8b5cf6',
        'Electronic': '#3b82f6',
        'Hip Hop': '#f97316',
        'R&B': '#ec4899',
        'Indie': '#06b6d4',
        'Rock': '#ef4444'
    };
    
    const datasets = Object.keys(genreGroups).map(genre => {
        return {
            label: genre,
            data: genreGroups[genre],
            backgroundColor: colors[genre] || '#71717a',
            pointRadius: 6,
            pointHoverRadius: 8
        };
    });
    
    charts.scatterCorrelation = new Chart(ctx, {
        type: 'scatter',
        data: {
            datasets: datasets
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: { color: '#a1a1aa', font: { family: 'Outfit' } }
                },
                tooltip: {
                    callbacks: {
                        label: (context) => {
                            const raw = context.raw;
                            return `${raw.track} - ${raw.artist} (D: ${raw.x}, E: ${raw.y})`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    title: { display: true, text: 'Danceability', color: '#a1a1aa', font: { family: 'Outfit' } },
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: '#a1a1aa' },
                    min: 0,
                    max: 1
                },
                y: {
                    title: { display: true, text: 'Energy', color: '#a1a1aa', font: { family: 'Outfit' } },
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: '#a1a1aa' },
                    min: 0,
                    max: 1
                }
            }
        }
    });
}

// 5. Chart: Trends over Years (Line Chart)
function updateTrendsLineChart() {
    const ctx = document.getElementById("chart-trends-line").getContext("2d");
    
    if (charts.trendsLine) {
        charts.trendsLine.destroy();
    }
    
    // Group records by release year
    const yearMetrics = {};
    // Seed all years to ensure continuous lines
    for (let y = 2018; y <= 2025; y++) {
        yearMetrics[y] = { count: 0, totalStreams: 0, totalPopularity: 0 };
    }
    
    filteredTracksData.forEach(t => {
        const year = t.release_year;
        if (yearMetrics[year]) {
            yearMetrics[year].count++;
            yearMetrics[year].totalStreams += t.streams_millions || 0;
            yearMetrics[year].totalPopularity += t.popularity || 0;
        }
    });
    
    const years = Object.keys(yearMetrics).map(Number).sort((a,b)=>a-b);
    const trackCounts = years.map(y => yearMetrics[y].count);
    const avgStreams = years.map(y => yearMetrics[y].count > 0 ? (yearMetrics[y].totalStreams / yearMetrics[y].count) : 0);
    
    charts.trendsLine = new Chart(ctx, {
        type: 'line',
        data: {
            labels: years,
            datasets: [
                {
                    label: 'Number of Releases',
                    data: trackCounts,
                    borderColor: '#8b5cf6',
                    backgroundColor: 'rgba(139, 92, 246, 0.1)',
                    yAxisID: 'y',
                    tension: 0.3,
                    fill: true
                },
                {
                    label: 'Avg Streams (M)',
                    data: avgStreams,
                    borderColor: '#1db954',
                    backgroundColor: 'transparent',
                    yAxisID: 'y1',
                    tension: 0.3,
                    borderDash: [5, 5]
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: { color: '#a1a1aa', font: { family: 'Outfit' } }
                }
            },
            scales: {
                x: {
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: '#a1a1aa' }
                },
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: '#a1a1aa' },
                    title: { display: true, text: 'Release Count', color: '#8b5cf6' }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    grid: { drawOnChartArea: false }, // Avoid grid lines overlap
                    ticks: { color: '#a1a1aa' },
                    title: { display: true, text: 'Average Streams (Millions)', color: '#1db954' }
                }
            }
        }
    });
}
