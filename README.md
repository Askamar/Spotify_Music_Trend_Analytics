# 🎵 Spotify Music Trend Analytics Dashboard

An interactive, high-fidelity web dashboard designed to explore and analyze Spotify music trends. Built completely from scratch using open-source web technologies, this dashboard provides deep insights into top tracks, artist performance, genre popularity, and the acoustic characteristics of music (like danceability, energy, and tempo) across a dataset of 2,500 top songs of all time.

---

## 📊 Key Features

- **Interactive Filtering Panel**: Dynamically filter the entire dashboard by searching for an artist, selecting a genre, or adjusting the double sliders for release years (2018–2025).
- **Summary KPIs**: Real-time cards displaying Total Tracks analyzed, Top Artist (by stream count), Average Popularity (0-100), and Average Danceability.
- **Top 10 Tracks Bar Chart**: Visualizes the most streamed songs in millions with clean, interactive hover states.
- **Audio Profile Radar Chart**: Maps out the average acoustic attributes (Danceability, Energy, Valence, Acousticness, Liveness, Speechiness) of your selected filters.
- **Genre Distribution Chart**: A doughnut chart displaying the proportion of tracks in each genre.
- **Danceability vs. Energy Correlation**: An interactive scatter plot grouping tracks by genre and mapping acoustic variables.
- **Music Trends Timeline**: Charts release frequency and average streams over time.
- **Track Explorer Table**: A fully searchable, paginated, and column-sortable data table with embedded visual popularity and danceability bars.

---

## 🚀 Technologies Used

- **Frontend Core**: HTML5 (Semantic Structure) & CSS3 (Custom Glassmorphic styles, vibrant gradients, and flex/grid layout variables).
- **Interactive Visualizations**: [Chart.js](https://www.chartjs.org/) (Interactive canvas charting engine).
- **Data Parsing**: [PapaParse](https://www.papaparse.com/) (Fast client-side CSV parsing library).
- **Data Processing**: Python 3.13 (Used to clean and enrich the raw streams dataset with metadata and audio features).

---

## 📁 Project Structure

```text
├── data/
│   ├── spotify_data.csv          # Raw streams dataset
│   └── spotify_tracks.csv        # Cleaned and enriched dataset (used by dashboard)
├── index.html                    # Dashboard structure and layout
├── style.css                     # Premium dark-theme styling
├── app.js                        # Stateful filtering and charting logic
├── enrich_data.py                # Python script to clean & enrich the data
├── generate_data.py              # Mock data generation script
└── README.md                     # Project documentation
```

---

## 🛠️ How to Run Locally

Since the dashboard fetches the data via a local CSV file, you need to run it through a local HTTP server to prevent CORS policies.

1. **Clone the repository** (or download the files).
2. Open your terminal in the project directory.
3. Start a local server using Python:
   ```bash
   python -m http.server 8000
   ```
4. Open your web browser and navigate to:
   **[http://localhost:8000](http://localhost:8000)**

---

## 📈 Data Enrichment Process

The raw dataset originally contained only three columns: `Songs & Artist`, `Streams`, and `Daily`. To enable a rich, multidimensional dashboard, the custom Python script `enrich_data.py` was used to:
1. Parse the joint `Songs & Artist` column into distinct `track_name` and `artists` columns.
2. Clean and format raw string streams into millions.
3. Automatically map key artists to their respective music genres.
4. Programmatically assign release years and realistic, correlated acoustic variables (Tempo, Valence, Acousticness, etc.) matching Spotify's Web API patterns.
