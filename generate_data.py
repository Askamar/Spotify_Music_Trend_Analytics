import csv
import random
import os

# Seed for reproducibility
random.seed(42)

# Ensure data directory exists
os.makedirs("data", exist_ok=True)

# Sample data pools
artists_genres = {
    "The Weeknd": "Pop/R&B",
    "Taylor Swift": "Pop/Country",
    "Drake": "Hip Hop/Rap",
    "Billie Eilish": "Alternative/Pop",
    "Ed Sheeran": "Pop/Folk",
    "Harry Styles": "Pop/Rock",
    "Dua Lipa": "Pop/Disco",
    "Post Malone": "Hip Hop/Pop",
    "Olivia Rodrigo": "Pop/Rock",
    "SZA": "R&B",
    "Justin Bieber": "Pop",
    "Ariana Grande": "Pop/R&B",
    "Bad Bunny": "Latin/Reggaeton",
    "Eminem": "Hip Hop/Rap",
    "Coldplay": "Alternative Rock",
    "Bruno Mars": "Funk/Pop",
    "Lana Del Rey": "Alternative/Indie",
    "Kendrick Lamar": "Hip Hop/Rap",
    "Khalid": "R&B/Pop",
    "Travis Scott": "Hip Hop/Trap"
}

track_templates = [
    ("Midnight Dreams", "Pop"),
    ("Shadows in the Rain", "Alternative"),
    ("Neon Heartbeat", "Electronic/Dance"),
    ("Late Night Conversations", "R&B"),
    ("Summer Breeze", "Pop"),
    ("Golden Hour Echoes", "Indie"),
    ("Chasing Sunrise", "Electronic/Dance"),
    ("Lost in Translation", "Alternative"),
    ("Coffee Shop Vibes", "Acoustic/Indie"),
    ("Electric Love Stories", "Pop/Disco"),
    ("After Hours Groove", "Funk/R&B"),
    ("Whispers in the Dark", "Rock"),
    ("Starlight Highway", "Pop/Rock"),
    ("Ocean Waves", "Ambient"),
    ("Shattered Glass", "Alternative"),
    ("Vibe Check", "Hip Hop/Rap"),
    ("Sunset Boulevard", "Pop"),
    ("Vintage Memories", "Folk/Indie"),
    ("Deep Blue", "Electronic"),
    ("City Lights", "Pop/R&B")
]

# Generate track names based on templates and keywords
adjectives = ["Sweet", "Bitter", "Wild", "Golden", "Midnight", "Electric", "Silent", "Dancing", "Broken", "Velvet"]
nouns = ["Heart", "Sky", "Dream", "Shadow", "Fire", "Ocean", "River", "Night", "Echo", "Lover"]

def generate_track_name():
    if random.random() < 0.4:
        return f"{random.choice(adjectives)} {random.choice(nouns)}"
    else:
        return random.choice(track_templates)[0]

# Write CSV file
with open("data/spotify_tracks.csv", mode="w", newline="", encoding="utf-8") as file:
    writer = csv.writer(file)
    writer.writerow([
        "track_id", "track_name", "artists", "album_name", "release_year",
        "popularity", "streams_millions", "danceability", "energy",
        "valence", "tempo_bpm", "loudness_db", "acousticness", 
        "liveness", "speechiness", "genre"
    ])
    
    track_id_counter = 1000
    
    # Generate 150 tracks
    for _ in range(150):
        artist = random.choice(list(artists_genres.keys()))
        primary_genre = artists_genres[artist].split("/")[0]
        
        track_name = generate_track_name()
        album_name = f"{track_name} (Deluxe)" if random.random() < 0.2 else f"{random.choice(nouns)} Album"
        release_year = random.randint(2018, 2025)
        
        # Correlate features slightly to make it realistic
        # Pop/Dance has higher danceability and energy
        if primary_genre in ["Pop", "Electronic", "Latin"]:
            danceability = round(random.uniform(0.65, 0.90), 2)
            energy = round(random.uniform(0.60, 0.85), 2)
            valence = round(random.uniform(0.50, 0.85), 2)
            tempo = random.randint(110, 140)
            loudness = round(random.uniform(-7.0, -3.0), 1)
            acousticness = round(random.uniform(0.05, 0.30), 2)
        # Acoustic/Alternative has lower energy, higher acousticness
        elif primary_genre in ["Alternative", "Indie", "Ambient", "Folk"]:
            danceability = round(random.uniform(0.40, 0.65), 2)
            energy = round(random.uniform(0.30, 0.60), 2)
            valence = round(random.uniform(0.20, 0.55), 2)
            tempo = random.randint(75, 120)
            loudness = round(random.uniform(-12.0, -6.0), 1)
            acousticness = round(random.uniform(0.40, 0.85), 2)
        # Hip Hop has high speechiness and danceability
        elif primary_genre in ["Hip Hop"]:
            danceability = round(random.uniform(0.70, 0.95), 2)
            energy = round(random.uniform(0.55, 0.80), 2)
            valence = round(random.uniform(0.40, 0.75), 2)
            tempo = random.randint(85, 160)
            loudness = round(random.uniform(-8.0, -4.0), 1)
            acousticness = round(random.uniform(0.10, 0.40), 2)
        else: # R&B / Default
            danceability = round(random.uniform(0.55, 0.75), 2)
            energy = round(random.uniform(0.45, 0.70), 2)
            valence = round(random.uniform(0.35, 0.65), 2)
            tempo = random.randint(90, 130)
            loudness = round(random.uniform(-9.0, -5.0), 1)
            acousticness = round(random.uniform(0.20, 0.50), 2)
            
        liveness = round(random.uniform(0.08, 0.25), 2)
        speechiness = round(random.uniform(0.03, 0.15) if primary_genre != "Hip Hop" else random.uniform(0.15, 0.35), 2)
        
        # Streams and popularity correlated with energy & danceability
        base_pop = int((danceability + energy) * 45) + random.randint(10, 20)
        popularity = min(100, max(20, base_pop))
        
        streams = round((popularity ** 1.6) * random.uniform(0.15, 0.25), 1)
        
        writer.writerow([
            f"spotify:{track_id_counter}",
            track_name,
            artist,
            album_name,
            release_year,
            popularity,
            streams,
            danceability,
            energy,
            valence,
            tempo,
            loudness,
            acousticness,
            liveness,
            speechiness,
            primary_genre
        ])
        
        track_id_counter += 1

print("Successfully generated mock Spotify tracks dataset in data/spotify_tracks.csv!")
