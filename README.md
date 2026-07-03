# 🎵 Spotify Music Trend Analytics & Data Science Suite

An interactive, professional data analytics and data science project designed to explore Spotify music trends. This suite combines a **Python Data Science Pipeline**, a **Jupyter Notebook for Exploratory Data Analysis (EDA)**, a **Power BI Integration Guide**, and a **High-Fidelity Custom Web Dashboard** built completely from scratch. 

It provides statistical correlation, data cleaning, and visual analysis across a dataset of 2,500 top-streamed songs of all time.

---

## 📊 Key Features

- **Interactive Filtering Panel**: Dynamically filter the dashboard by searching for an artist, selecting a genre, or adjusting the double sliders for release years (2018–2025).
- **Dual Dashboard Modes**: Toggle between a custom client-side **JavaScript Dashboard** and a live embedded **Power BI Cloud Report**.
- **Jupyter Notebook Pipeline**: A complete notebook covering statistical calculations, data types verification, and static Seaborn plotting.
- **Summary KPIs**: Real-time cards displaying Total Tracks analyzed, Top Artist (by stream count), Average Popularity (0-100), and Average Danceability.
- **Top 10 Tracks Bar Chart**: Visualizes the most streamed songs in millions with clean, interactive hover states.
- **Audio Profile Radar Chart**: Maps out the average acoustic attributes (Danceability, Energy, Valence, Acousticness, Liveness, Speechiness) of your selected filters.
- **Track Explorer Table**: A fully searchable, paginated, and column-sortable data table with embedded visual popularity and danceability bars.

---

## 📁 Project Structure

```text
├── data/
│   ├── spotify_data.csv            # Raw streams dataset
│   ├── spotify_tracks.csv          # Enriched dataset (used by dashboard)
│   └── spotify_tracks_cleaned.csv  # Output dataset from Python pipeline
├── visualizations/                 # Generated static charts from Python pipeline
│   ├── correlation_matrix.png      # Audio feature correlation heatmap
│   ├── danceability_vs_energy.png  # Scatter plot by genre
│   ├── streams_distribution.png    # Frequency distribution of streams
│   └── top_artists_streams.png     # Bar chart of top artists
├── index.html                      # Web dashboard layout and structure
├── style.css                       # Premium dark-theme glassmorphic styling
├── app.js                          # Stateful filtering, charting, and view toggling
├── data_analysis.py                # Python cleaning, EDA, and plotting script
├── enrich_data.py                  # Initial data mapping and features simulator
├── spotify_analysis.ipynb          # Jupyter Notebook for interactive EDA
├── POWERBI_GUIDE.md                # Guide for DAX, data models, and embedding
├── requirements.txt                # Python library dependencies
└── README.md                       # Project documentation
```

---

## 🐍 Python Data Science & Analysis Pipeline

If you want to run statistical analysis and generate static reports, a Python pipeline is included.

### 1. Install Dependencies
Ensure you have Python installed, then run:
```bash
pip install -r requirements.txt
```

### 2. Run the Analysis Script
To clean the data, generate descriptive statistics, and export analysis charts to the `visualizations/` folder, run:
```bash
python data_analysis.py
```

### 3. Open the Jupyter Notebook
For an interactive, step-by-step walkthrough of the data cleaning, statistics, and plotting:
```bash
jupyter notebook spotify_analysis.ipynb
```

---

## 🛠️ How to Run the Web Dashboard Locally

Since the dashboard fetches the data via a local CSV file, you need to run it through a local HTTP server to prevent CORS policies.

1. Start a local server using Python:
   ```bash
   python -m http.server 8000
   ```
2. Open your web browser and navigate to:
   **[http://localhost:8000](http://localhost:8000)**
3. **Power BI Tab**: Click the "Power BI Report" tab on the sidebar. If you have published your report to the Power BI Service, you can click "Paste Embed Link" to load your live report inside the page. Refer to `POWERBI_GUIDE.md` for instructions.

