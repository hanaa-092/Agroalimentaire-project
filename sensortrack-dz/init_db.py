from main import SessionLocal, Entreprise, Aliment, Capteur

db = SessionLocal()

# Créer des aliments
aliments_data = [
    {"nom": "Produits laitiers", "seuil_temp_min": 2, "seuil_temp_max": 8, "seuil_hum_min": 40, "seuil_hum_max": 70, "color": "bg-blue-500", "icon": "🥛"},
    {"nom": "Viandes", "seuil_temp_min": 0, "seuil_temp_max": 4, "seuil_hum_min": 40, "seuil_hum_max": 60, "color": "bg-red-500", "icon": "🥩"},
    {"nom": "Poissons", "seuil_temp_min": -2, "seuil_temp_max": 2, "seuil_hum_min": 50, "seuil_hum_max": 70, "color": "bg-cyan-500", "icon": "🐟"},
    {"nom": "Surgelés", "seuil_temp_min": -25, "seuil_temp_max": -18, "seuil_hum_min": 40, "seuil_hum_max": 60, "color": "bg-indigo-500", "icon": "❄️"},
]

for aliment_data in aliments_data:
    aliment = Aliment(**aliment_data)
    db.add(aliment)

# Créer des entreprises
entreprises_data = [
    {"nom": "POS Alger", "wilaya": "Alger", "adresse": "10 Rue de la Liberté", "telephone": "0555123456", "email": "pos.alger@foodtrack.dz", "responsable": "Ahmed Benali"},
    {"nom": "POS Oran", "wilaya": "Oran", "adresse": "15 Bd de la Revolution", "telephone": "0556234567", "email": "pos.oran@foodtrack.dz", "responsable": "Fatima Khelif"},
]

for ent_data in entreprises_data:
    entreprise = Entreprise(**ent_data)
    db.add(entreprise)

db.commit()
print("✅ Base de données initialisée avec succès!")
db.close()