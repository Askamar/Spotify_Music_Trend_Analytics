# 📊 Power BI Implementation Guide for Spotify Analytics

This guide details how to implement a Power BI dashboard using the enriched Spotify dataset (`data/spotify_tracks.csv`) and how you can optionally embed it directly into your web dashboard.

---

## 🛠️ Method 1: Building the Dashboard in Power BI Desktop

Follow these steps to build the report in Power BI:

### 1. Load the Dataset
1. Open **Power BI Desktop**.
2. Click **Get Data** > **Text/CSV**.
3. Select the enriched file: `data/spotify_tracks.csv`.
4. Click **Transform Data** to open the Power Query Editor.

### 2. Power Query Transformations (Data Cleaning)
In the Power Query Editor, verify the data types:
* `release_year`, `popularity`, `tempo_bpm` $\rightarrow$ **Whole Number**
* `streams_millions`, `danceability`, `energy`, `valence`, `loudness_db`, `acousticness`, `liveness`, `speechiness` $\rightarrow$ **Decimal Number**
* `track_name`, `artists`, `album_name`, `genre` $\rightarrow$ **Text**
* Click **Close & Apply** on the top-left to load the clean data.

### 3. Create Key Measures (DAX Formulas)
Create these measures to display metrics. Right-click the table and choose **New Measure**:

* **Total Tracks Analyzed**:
  ```dax
  Total Tracks = COUNTROWS('spotify_tracks')
  ```
* **Total Streams (Billions)**:
  ```dax
  Total Streams (Bn) = DIVIDE(SUM('spotify_tracks'[streams_millions]), 1000, 0)
  ```
* **Average Popularity**:
  ```dax
  Avg Popularity = AVERAGE('spotify_tracks'[popularity])
  ```
* **Average Danceability**:
  ```dax
  Avg Danceability = AVERAGE('spotify_tracks'[danceability])
  ```
* **Top Genre**:
  ```dax
  Top Genre = 
  VAR GenreCounts = 
      ADDCOLUMNS(
          VALUES('spotify_tracks'[genre]),
          "TrackCount", CALCULATE(COUNT('spotify_tracks'[track_id]))
      )
  RETURN
      SELECTCOLUMNS(
          TOPN(1, GenreCounts, [TrackCount], DESC),
          "genre", 'spotify_tracks'[genre]
      )
  ```

### 4. Create Visualizations
Configure the following visuals on your canvas:

* **Cards (KPIs)**: Create 4 card visuals and place the measures: `Total Tracks`, `Total Streams (Bn)`, `Avg Popularity`, and `Avg Danceability`.
* **Top 10 Tracks (Horizontal Bar Chart)**:
  * **Y-Axis**: `track_name`
  * **X-Axis**: `streams_millions` (Filter the visual using Top N filters to show Top 10 tracks by `streams_millions`).
* **Scatter Plot (Danceability vs Energy)**:
  * **X-Axis**: `danceability`
  * **Y-Axis**: `energy`
  * **Details**: `track_name`
  * **Legend/Color**: `genre`
* **Genre Breakdown (Donut Chart)**:
  * **Legend**: `genre`
  * **Values**: `track_id` (Count)
* **Audio Features Profiler (Radar Chart)**:
  * *Note: The Radar chart is a custom visual.* Click the three dots in the Visualizations pane > **Get more visuals** > search for **Radar Chart** (by Microsoft) and add it.
  * **Category**: Create a parameter or pull average values of `danceability`, `energy`, `valence`, `acousticness`, `liveness`, and `speechiness`.
* **Music Trends over Time (Line Chart)**:
  * **Shared Axis**: `release_year`
  * **Values**: Count of `track_id` and average of `streams_millions`.

---

## 🌐 Method 2: Embedding Power BI into your Web Dashboard

If you publish your dashboard to the web via Power BI Service, you can display it directly inside your HTML web app.

### 1. Publish to Power BI Service
1. Click **Publish** on the home ribbon in Power BI Desktop.
2. Select your workspace (e.g., "My Workspace").
3. Once published, open [Power BI Service](https://app.powerbi.com/) in your browser.

### 2. Generate Embed Code
1. Open the published report in Power BI Service.
2. Click **File** > **Share** > **Embed report** > **Publish to web (public)**.
3. Copy the **iframe URL** (the link in the `src` attribute of the HTML code provided, which starts with `https://app.powerbi.com/view?...`).

### 3. Add to Web Dashboard
We have prepared a layout container inside `index.html`. You can paste the link in your `app.js` or directly replace the placeholder iframe in `index.html`.

For example, replace the chart canvas rows with an iframe like this:
```html
<iframe title="Spotify Music Analytics" width="100%" height="600px" src="YOUR_PASTED_POWERBI_LINK_HERE" frameborder="0" allowFullScreen="true"></iframe>
```
