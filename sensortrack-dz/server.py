import Pyro5.api
import Pyro5.server
import requests
from datetime import datetime

API_URL = "http://localhost:8000/api"

@Pyro5.api.expose
class SensorTrackRMI:
    """
    Service RMI pour SensorTrack DZ
    Permet la gestion à distance via terminal
    """
    
    def __init__(self):
        self.api_url = API_URL
        print("✅ Service RMI SensorTrack initialisé")
    
    
    def ajouter_entreprise(self, nom, wilaya, adresse, telephone, email, responsable):
        """Ajouter une nouvelle entreprise"""
        try:
            data = {
                "nom": nom,
                "wilaya": wilaya,
                "adresse": adresse,
                "telephone": telephone,
                "email": email,
                "responsable": responsable
            }
            response = requests.post(f"{self.api_url}/entreprises", json=data)
            if response.status_code == 200:
                entreprise = response.json()
                return {
                    "success": True,
                    "message": f"✅ Entreprise '{nom}' ajoutée avec succès",
                    "id": entreprise['id'],
                    "data": entreprise
                }
            else:
                return {"success": False, "message": f"❌ Erreur: {response.text}"}
        except Exception as e:
            return {"success": False, "message": f"❌ Exception: {str(e)}"}
    
    def lister_entreprises(self):
        """Lister toutes les entreprises"""
        try:
            response = requests.get(f"{self.api_url}/entreprises")
            if response.status_code == 200:
                entreprises = response.json()
                return {
                    "success": True,
                    "count": len(entreprises),
                    "data": entreprises
                }
            else:
                return {"success": False, "message": f"❌ Erreur: {response.text}"}
        except Exception as e:
            return {"success": False, "message": f"❌ Exception: {str(e)}"}
    
    def modifier_entreprise(self, entreprise_id, nom=None, wilaya=None, adresse=None, 
                           telephone=None, email=None, responsable=None):
        """Modifier une entreprise existante"""
        try:
            response = requests.get(f"{self.api_url}/entreprises/{entreprise_id}")
            if response.status_code != 200:
                return {"success": False, "message": f"❌ Entreprise {entreprise_id} non trouvée"}
            
            entreprise = response.json()
            
            data = {
                "nom": nom or entreprise['nom'],
                "wilaya": wilaya or entreprise['wilaya'],
                "adresse": adresse or entreprise['adresse'],
                "telephone": telephone or entreprise['telephone'],
                "email": email or entreprise['email'],
                "responsable": responsable or entreprise['responsable']
            }
            
            response = requests.put(f"{self.api_url}/entreprises/{entreprise_id}", json=data)
            if response.status_code == 200:
                return {
                    "success": True,
                    "message": f"✅ Entreprise {entreprise_id} modifiée",
                    "data": response.json()
                }
            else:
                return {"success": False, "message": f"❌ Erreur: {response.text}"}
        except Exception as e:
            return {"success": False, "message": f"❌ Exception: {str(e)}"}
    
    def supprimer_entreprise(self, entreprise_id):
        """Supprimer une entreprise"""
        try:
            response = requests.delete(f"{self.api_url}/entreprises/{entreprise_id}")
            if response.status_code == 200:
                return {
                    "success": True,
                    "message": f"✅ Entreprise {entreprise_id} supprimée"
                }
            else:
                return {"success": False, "message": f"❌ Erreur: {response.text}"}
        except Exception as e:
            return {"success": False, "message": f"❌ Exception: {str(e)}"}
    
    
    def ajouter_capteur(self, entreprise_id, aliment_id, nom, zone):
        """Ajouter un nouveau capteur"""
        try:
            data = {
                "entreprise_id": entreprise_id,
                "aliment_id": aliment_id,
                "nom": nom,
                "zone": zone
            }
            response = requests.post(f"{self.api_url}/capteurs", json=data)
            if response.status_code == 200:
                capteur = response.json()
                return {
                    "success": True,
                    "message": f"✅ Capteur '{nom}' ajouté",
                    "id": capteur['id'],
                    "data": capteur
                }
            else:
                return {"success": False, "message": f"❌ Erreur: {response.text}"}
        except Exception as e:
            return {"success": False, "message": f"❌ Exception: {str(e)}"}
    
    def lister_capteurs(self, entreprise_id=None):
        """Lister tous les capteurs ou ceux d'une entreprise"""
        try:
            if entreprise_id:
                url = f"{self.api_url}/entreprises/{entreprise_id}/capteurs"
            else:
                url = f"{self.api_url}/capteurs"
            
            response = requests.get(url)
            if response.status_code == 200:
                capteurs = response.json()
                return {
                    "success": True,
                    "count": len(capteurs),
                    "data": capteurs
                }
            else:
                return {"success": False, "message": f"❌ Erreur: {response.text}"}
        except Exception as e:
            return {"success": False, "message": f"❌ Exception: {str(e)}"}
    
    def modifier_capteur(self, capteur_id, nom=None, zone=None, aliment_id=None, actif=None):
        """Modifier un capteur"""
        try:
            data = {}
            if nom: data['nom'] = nom
            if zone: data['zone'] = zone
            if aliment_id: data['aliment_id'] = aliment_id
            if actif is not None: data['actif'] = actif
            
            response = requests.put(f"{self.api_url}/capteurs/{capteur_id}", json=data)
            if response.status_code == 200:
                return {
                    "success": True,
                    "message": f"✅ Capteur {capteur_id} modifié",
                    "data": response.json()
                }
            else:
                return {"success": False, "message": f"❌ Erreur: {response.text}"}
        except Exception as e:
            return {"success": False, "message": f"❌ Exception: {str(e)}"}
    
    def supprimer_capteur(self, capteur_id):
        """Supprimer un capteur"""
        try:
            response = requests.delete(f"{self.api_url}/capteurs/{capteur_id}")
            if response.status_code == 200:
                return {
                    "success": True,
                    "message": f"✅ Capteur {capteur_id} supprimé"
                }
            else:
                return {"success": False, "message": f"❌ Erreur: {response.text}"}
        except Exception as e:
            return {"success": False, "message": f"❌ Exception: {str(e)}"}
    
    
    def ajouter_aliment(self, nom, seuil_temp_min, seuil_temp_max, 
                       seuil_hum_min, seuil_hum_max):
        """Ajouter un type d'aliment"""
        try:
            data = {
                "nom": nom,
                "seuil_temp_min": seuil_temp_min,
                "seuil_temp_max": seuil_temp_max,
                "seuil_hum_min": seuil_hum_min,
                "seuil_hum_max": seuil_hum_max,
                "color": "bg-blue-500",
                "icon": "📦"
            }
            response = requests.post(f"{self.api_url}/aliments", json=data)
            if response.status_code == 200:
                aliment = response.json()
                return {
                    "success": True,
                    "message": f"✅ Aliment '{nom}' ajouté",
                    "id": aliment['id'],
                    "data": aliment
                }
            else:
                return {"success": False, "message": f"❌ Erreur: {response.text}"}
        except Exception as e:
            return {"success": False, "message": f"❌ Exception: {str(e)}"}
    
    def lister_aliments(self):
        """Lister tous les types d'aliments"""
        try:
            response = requests.get(f"{self.api_url}/aliments")
            if response.status_code == 200:
                aliments = response.json()
                return {
                    "success": True,
                    "count": len(aliments),
                    "data": aliments
                }
            else:
                return {"success": False, "message": f"❌ Erreur: {response.text}"}
        except Exception as e:
            return {"success": False, "message": f"❌ Exception: {str(e)}"}
    
    
    def lister_alertes_actives(self):
        """Lister toutes les alertes actives"""
        try:
            response = requests.get(f"{self.api_url}/alertes/actives")
            if response.status_code == 200:
                alertes = response.json()
                return {
                    "success": True,
                    "count": len(alertes),
                    "data": alertes
                }
            else:
                return {"success": False, "message": f"❌ Erreur: {response.text}"}
        except Exception as e:
            return {"success": False, "message": f"❌ Exception: {str(e)}"}
    
    def resoudre_alerte(self, alerte_id, action_prise, commentaire=""):
        """Résoudre une alerte"""
        try:
            data = {
                "action_prise": action_prise,
                "commentaire": commentaire
            }
            response = requests.post(f"{self.api_url}/alertes/{alerte_id}/resoudre", json=data)
            if response.status_code == 200:
                return {
                    "success": True,
                    "message": f"✅ Alerte {alerte_id} résolue",
                    "data": response.json()
                }
            else:
                return {"success": False, "message": f"❌ Erreur: {response.text}"}
        except Exception as e:
            return {"success": False, "message": f"❌ Exception: {str(e)}"}
    
    
    def obtenir_statistiques(self):
        """Obtenir les statistiques du système"""
        try:
            response = requests.get(f"{self.api_url}/statistiques/dashboard")
            if response.status_code == 200:
                stats = response.json()
                return {
                    "success": True,
                    "data": stats
                }
            else:
                return {"success": False, "message": f"❌ Erreur: {response.text}"}
        except Exception as e:
            return {"success": False, "message": f"❌ Exception: {str(e)}"}
    
    def ping(self):
        """Tester la connexion"""
        return {
            "success": True,
            "message": "🟢 Service RMI opérationnel",
            "timestamp": datetime.now().isoformat()
        }


def main():
    print("=" * 60)
    print("🚀 DÉMARRAGE DU SERVEUR RMI - SensorTrack DZ")
    print("=" * 60)
    
    service = SensorTrackRMI()
    
    daemon = Pyro5.server.Daemon(host="localhost", port=9090)
    
    uri = daemon.register(service, "sensortrack.rmi")
    
    print(f"\n✅ Serveur RMI démarré avec succès!")
    print(f"📍 URI: {uri}")
    print(f"🌐 Host: localhost")
    print(f"🔌 Port: 9090")
    print(f"📛 Nom du service: sensortrack.rmi")
    print("\n💡 Le serveur attend les connexions des clients...")
    print("=" * 60)
    
    daemon.requestLoop()


if __name__ == "__main__":
    main()