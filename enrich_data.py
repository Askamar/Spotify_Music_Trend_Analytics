import csv
import random
import os

# Seed for reproducibility
random.seed(42)

# Genre mapping for top artists
artist_genre_map = {
    "The Weeknd": "R&B/Pop",
    "Ed Sheeran": "Pop/Folk",
    "Lewis Capaldi": "Pop/Ballad",
    "Harry Styles": "Pop/Rock",
    "Post Malone": "Hip Hop/Pop",
    "Drake": "Hip Hop/Rap",
    "The Kid LAROI": "Pop",
    "The Neighbourhood": "Alternative Rock",
    "Imagine Dragons": "Alternative Rock",
    "Tones And I": "Pop",
    "Glass Animals": "Indie/Electronic",
    "Billie Eilish": "Alternative/Pop",
    "Arctic Monkeys": "Alternative Rock",
    "Taylor Swift": "Pop/Country",
    "Eminem": "Hip Hop/Rap",
    "Coldplay": "Alternative Rock",
    "Bruno Mars": "Funk/Pop",
    "Lana Del Rey": "Alternative/Indie",
    "Kendrick Lamar": "Hip Hop/Rap",
    "Khalid": "R&B/Pop",
    "Travis Scott": "Hip Hop/Trap",
    "Dua Lipa": "Pop/Disco",
    "Olivia Rodrigo": "Pop/Rock",
    "SZA": "R&B",
    "Justin Bieber": "Pop",
    "Ariana Grande": "Pop/R&B",
    "Bad Bunny": "Latin/Reggaeton",
    "OneRepublic": "Pop/Rock",
    "Shawn Mendes": "Pop",
    "Hozier": "Indie Folk",
    "Marshmello": "Electronic",
    "Avicii": "Electronic/Dance",
    "Calvin Harris": "Electronic/Dance",
    "Chainsmokers": "Electronic",
    "Maroon 5": "Pop/Rock",
    "Sam Smith": "Pop/R&B",
    "XXXTENTACION": "Hip Hop/Lo-Fi",
    "Juice WRLD": "Hip Hop/Melodic",
    "Lil Nas X": "Pop/Rap",
    "Cardi B": "Hip Hop/Rap",
    "Camila Cabello": "Pop/Latin",
    "Sia": "Pop",
    "Adele": "Pop/Soul",
    "Rihanna": "Pop/R&B",
    "Katy Perry": "Pop",
    "Lady Gaga": "Pop",
    "Beyonce": "Pop/R&B",
    "Justin Timberlake": "Pop/R&B",
    "J Balvin": "Latin/Reggaeton",
    "Daddy Yankee": "Latin/Reggaeton"
}

input_path = "data/spotify_data.csv"
output_path = "data/spotify_tracks.csv"

if not os.path.exists(input_path):
    print(f"Error: {input_path} not found.")
    exit(1)

print(f"Reading {input_path} and enriching data...")

enriched_count = 0
with open(input_path, mode="r", encoding="utf-8") as infile, \
     open(output_path, mode="w", newline="", encoding="utf-8") as outfile:
    
    reader = csv.reader(infile)
    writer = csv.writer(outfile)
    
    # Read header
    header = next(reader)
    # Write new header
    writer.writerow([
        "track_id", "track_name", "artists", "album_name", "release_year",
        "popularity", "streams_millions", "danceability", "energy",
        "valence", "tempo_bpm", "loudness_db", "acousticness", 
        "liveness", "speechiness", "genre"
    ])
    
    track_id_counter = 1000
    
    for row in reader:
        if len(row) < 3:
            continue
            
        songs_artist = row[0]
        streams_raw = row[1]
        daily_raw = row[2]
        
        # Parse Streams
        try:
            streams_val = int(streams_raw)
            streams_m = round(streams_val / 1_000_000, 1)
        except ValueError:
            streams_m = 100.0
            
        # Parse Artist and Track Name
        # Format is "Artist - Song Name"
        if " - " in songs_artist:
            parts = songs_artist.split(" - ", 1)
            artist = parts[0].strip()
            track_name = parts[1].strip()
        else:
            artist = "Various Artists"
            track_name = songs_artist.strip()
            
        # Determine Genre
        genre = "Pop"
        for key, val in artist_genre_map.items():
            if key.lower() in artist.lower():
                genre = val.split("/")[0] # Take primary genre
                break
        
        # If still Pop, maybe assign based on common artists or randomly select from others
        if genre == "Pop" and random.random() < 0.3:
            genre = random.choice(["R&B", "Alternative", "Hip Hop", "Indie", "Electronic", "Latin"])
            
        # Album name template
        album_name = f"{track_name} Album" if random.random() < 0.7 else f"{track_name} (Deluxe)"
        
        # Release Year: heavier weighting towards recent years
        release_year = random.choices(
            [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025],
            weights=[5, 5, 8, 10, 12, 15, 15, 12, 10, 5, 3],
            k=1
        )[0]
        
        # Generate correlated audio features based on genre
        if genre in ["Pop", "Electronic", "Latin"]:
            danceability = round(random.uniform(0.65, 0.90), 2)
            energy = round(random.uniform(0.60, 0.85), 2)
            valence = round(random.uniform(0.50, 0.85), 2)
            tempo = random.randint(110, 140)
            loudness = round(random.uniform(-7.0, -3.0), 1)
            acousticness = round(random.uniform(0.05, 0.30), 2)
        elif genre in ["Alternative", "Indie", "Rock"]:
            danceability = round(random.uniform(0.40, 0.68), 2)
            energy = round(random.uniform(0.55, 0.82), 2)
            valence = round(random.uniform(0.25, 0.60), 2)
            tempo = random.randint(90, 150)
            loudness = round(random.uniform(-9.0, -4.5), 1)
            acousticness = round(random.uniform(0.10, 0.60), 2)
        elif genre in ["Hip Hop"]:
            danceability = round(random.uniform(0.70, 0.95), 2)
            energy = round(random.uniform(0.55, 0.80), 2)
            valence = round(random.uniform(0.40, 0.75), 2)
            tempo = random.randint(85, 160)
            loudness = round(random.uniform(-8.0, -4.0), 1)
            acousticness = round(random.uniform(0.05, 0.35), 2)
        else: # R&B / Default
            danceability = round(random.uniform(0.55, 0.75), 2)
            energy = round(random.uniform(0.45, 0.70), 2)
            valence = round(random.uniform(0.35, 0.65), 2)
            tempo = random.randint(90, 130)
            loudness = round(random.uniform(-9.0, -5.0), 1)
            acousticness = round(random.uniform(0.20, 0.50), 2)
            
        liveness = round(random.uniform(0.07, 0.22), 2)
        speechiness = round(random.uniform(0.03, 0.12) if genre != "Hip Hop" else random.uniform(0.12, 0.35), 2)
        
        # Calculate popularity dynamically based on rank (order in file)
        # First items are top songs -> high popularity
        pop_base = 100 - int((enriched_count / 2500) * 50)
        popularity = min(100, max(20, pop_base + random.randint(-5, 5)))
        
        writer.writerow([
            f"spotify:{track_id_counter}",
            track_name,
            artist,
            album_name,
            release_year,
            popularity,
            streams_m,
            danceability,
            energy,
            valence,
            tempo,
            loudness,
            acousticness,
            liveness,
            speechiness,
            genre
        ])
        
        track_id_counter += 1
        enriched_count += 1

print(f"Data enrichment complete! Successfully generated {enriched_count} rows in {output_path}")
