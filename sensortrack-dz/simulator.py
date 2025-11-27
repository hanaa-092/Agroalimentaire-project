import requests
import random
import time

API_URL = "http://localhost:8000/api"

def simulate_sensor_data():
    print("🌡️ Démarrage du simulateur de capteurs...\n")
    
    while True:
        try:
            
            response = requests.get(f"{API_URL}/capteurs")
            if response.status_code != 200:
                print("❌ Impossible de récupérer les capteurs")
                time.sleep(5)
                continue
                
            capteurs = response.json()
            
            if not capteurs:
                print("⚠️ Aucun capteur trouvé. Ajoute des capteurs d'abord!")
                time.sleep(10)
                continue
            
            for capteur in capteurs:
                if not capteur.get('actif', True):
                    continue
                
               
                if random.random() < 0.3:
                   
                    temperature = capteur['seuil_temp_max'] + random.uniform(1, 3)
                    print(f"🚨 ALERTE: Capteur {capteur['id']} - Température élevée: {temperature}°C")
                else:
                    
                    temperature = random.uniform(
                        capteur['seuil_temp_min'] + 0.5,
                        capteur['seuil_temp_max'] - 0.5
                    )
                
                humidite = random.uniform(
                    capteur['seuil_hum_min'],
                    capteur['seuil_hum_max']
                )
                
             
                response = requests.post(f"{API_URL}/mesures", json={
                    "capteur_id": capteur['id'],
                    "temperature": round(temperature, 1),
                    "humidite": round(humidite, 1)
                })
                
                if response.status_code == 200:
                    print(f"✓ Capteur {capteur['id']}: {round(temperature, 1)}°C, {round(humidite, 1)}%")
                else:
                    print(f"❌ Erreur pour capteur {capteur['id']}")
            
            print(f"\n⏱️ Pause 10 secondes...\n")
            time.sleep(10)
            
        except Exception as e:
            print(f"❌ Erreur: {e}")
            time.sleep(5)

if __name__ == "__main__":
    simulate_sensor_data()