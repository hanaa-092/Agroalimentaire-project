
from main import SessionLocal, Alerte, Capteur, Entreprise
from datetime import datetime, timedelta
import random

db = SessionLocal()

print("🚀 Création d'alertes pour le système...\n")

capteurs = db.query(Capteur).all()
entreprises = db.query(Entreprise).all()

if not capteurs:
    print("❌ Aucun capteur trouvé!")
    print("💡 Ajoutez d'abord des entreprises et capteurs via le frontend.")
    db.close()
    exit()

types_alertes = ['Température élevée', 'Température basse', 'Humidité élevée', 'Humidité basse']
severites = ['Critique', 'Élevée', 'Moyenne', 'Faible']

alertes_crees = 0

for i in range(50):
    capteur = random.choice(capteurs)
    type_alerte = random.choice(types_alertes)
    
    if 'Température' in type_alerte:
        if 'élevée' in type_alerte:
            valeur = capteur.seuil_temp_max + random.uniform(1, 5)
            seuil = capteur.seuil_temp_max
        else:
            valeur = capteur.seuil_temp_min - random.uniform(1, 5)
            seuil = capteur.seuil_temp_min
    else:
        if 'élevée' in type_alerte:
            valeur = capteur.seuil_hum_max + random.uniform(5, 15)
            seuil = capteur.seuil_hum_max
        else:
            valeur = capteur.seuil_hum_min - random.uniform(5, 15)
            seuil = capteur.seuil_hum_min
    
    date_alerte = datetime.utcnow() - timedelta(
        days=random.randint(0, 7),
        hours=random.randint(0, 23),
        minutes=random.randint(0, 59)
    )
    
    resolu = random.random() < 0.7
    
    alerte = Alerte(
        capteur_id=capteur.id,
        type=type_alerte,
        severite=random.choice(severites),
        valeur=round(valeur, 1),
        seuil=seuil,
        date=date_alerte,
        resolu=resolu,
        resolution_date=date_alerte + timedelta(hours=random.randint(1, 24)) if resolu else None,
        action_prise="Action corrective appliquée" if resolu else None,
        commentaire="Problème résolu par l'équipe technique" if resolu else None
    )
    
    db.add(alerte)
    alertes_crees += 1
    
    if (i + 1) % 10 == 0:
        print(f"✅ {i + 1} alertes créées...")

print("\n🔥 Création d'alertes actives...")

for i in range(10):
    capteur = random.choice(capteurs)
    type_alerte = random.choice(types_alertes)
    
    if 'Température' in type_alerte:
        if 'élevée' in type_alerte:
            valeur = capteur.seuil_temp_max + random.uniform(2, 6)
            seuil = capteur.seuil_temp_max
            severite = 'Critique' if valeur > capteur.seuil_temp_max + 3 else 'Élevée'
        else:
            valeur = capteur.seuil_temp_min - random.uniform(2, 6)
            seuil = capteur.seuil_temp_min
            severite = 'Critique' if valeur < capteur.seuil_temp_min - 3 else 'Élevée'
    else:
        if 'élevée' in type_alerte:
            valeur = capteur.seuil_hum_max + random.uniform(10, 20)
            seuil = capteur.seuil_hum_max
            severite = 'Moyenne'
        else:
            valeur = capteur.seuil_hum_min - random.uniform(10, 20)
            seuil = capteur.seuil_hum_min
            severite = 'Moyenne'
    
    alerte = Alerte(
        capteur_id=capteur.id,
        type=type_alerte,
        severite=severite,
        valeur=round(valeur, 1),
        seuil=seuil,
        date=datetime.utcnow() - timedelta(minutes=random.randint(5, 120)),
        resolu=False
    )
    
    db.add(alerte)
    alertes_crees += 1

db.commit()

print(f"\n✅ {alertes_crees} alertes créées avec succès!")
print(f"📊 {len(entreprises)} entreprises")
print(f"📡 {len(capteurs)} capteurs")
print("\n🎉 Base de données prête ! Rafraîchis le frontend pour voir les alertes.")

db.close()