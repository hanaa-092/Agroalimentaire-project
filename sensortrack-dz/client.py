import Pyro5.api
import sys
from tabulate import tabulate
from datetime import datetime

class SensorTrackClient:
    """Client terminal pour SensorTrack RMI"""
    
    def __init__(self, uri="PYRO:sensortrack.rmi@localhost:9090"):
        try:
            self.service = Pyro5.api.Proxy(uri)
            # Tester la connexion
            result = self.service.ping()
            if result['success']:
                print(f"\n{result['message']}")
                print(f"⏰ {result['timestamp']}\n")
            else:
                print("❌ Impossible de se connecter au serveur RMI")
                sys.exit(1)
        except Exception as e:
            print(f"❌ Erreur de connexion: {e}")
            print("\n💡 Assure-toi que le serveur RMI est démarré (python rmi_server.py)")
            sys.exit(1)
    
    def afficher_menu_principal(self):
        """Afficher le menu principal"""
        print("\n" + "="*60)
        print("📊 SENSORTRACK DZ - TERMINAL RMI")
        print("="*60)
        print("\n[1] 🏢 Gestion des Entreprises")
        print("[2] 📡 Gestion des Capteurs")
        print("[3] 🍱 Gestion des Aliments")
        print("[4] 🚨 Gestion des Alertes")
        print("[5] 📈 Statistiques")
        print("[0] ❌ Quitter")
        print("="*60)
    
    
    def menu_entreprises(self):
        """Menu de gestion des entreprises"""
        while True:
            print("\n" + "-"*60)
            print("🏢 GESTION DES ENTREPRISES")
            print("-"*60)
            print("[1] Ajouter une entreprise")
            print("[2] Lister les entreprises")
            print("[3] Modifier une entreprise")
            print("[4] Supprimer une entreprise")
            print("[0] Retour")
            print("-"*60)
            
            choix = input("\nChoix: ").strip()
            
            if choix == '1':
                self.ajouter_entreprise()
            elif choix == '2':
                self.lister_entreprises()
            elif choix == '3':
                self.modifier_entreprise()
            elif choix == '4':
                self.supprimer_entreprise()
            elif choix == '0':
                break
            else:
                print("❌ Choix invalide")
    
    def ajouter_entreprise(self):
        """Ajouter une entreprise"""
        print("\n➕ AJOUTER UNE ENTREPRISE")
        print("-"*60)
        
        nom = input("Nom: ").strip()
        wilaya = input("Wilaya: ").strip()
        adresse = input("Adresse: ").strip()
        telephone = input("Téléphone: ").strip()
        email = input("Email: ").strip()
        responsable = input("Responsable: ").strip()
        
        if not all([nom, wilaya, adresse, telephone, email, responsable]):
            print("❌ Tous les champs sont obligatoires")
            return
        
        result = self.service.ajouter_entreprise(nom, wilaya, adresse, telephone, email, responsable)
        
        if result['success']:
            print(f"\n{result['message']}")
            print(f"🆔 ID: {result['id']}")
        else:
            print(f"\n{result['message']}")
    
    def lister_entreprises(self):
        """Lister les entreprises"""
        result = self.service.lister_entreprises()
        
        if result['success']:
            print(f"\n📋 {result['count']} entreprise(s) trouvée(s)")
            print("-"*60)
            
            if result['data']:
                headers = ['ID', 'Nom', 'Wilaya', 'Téléphone', 'Email', 'Responsable']
                rows = []
                for ent in result['data']:
                    rows.append([
                        ent['id'],
                        ent['nom'][:20],
                        ent['wilaya'],
                        ent['telephone'],
                        ent['email'][:25],
                        ent['responsable'][:20]
                    ])
                
                print(tabulate(rows, headers=headers, tablefmt='grid'))
            else:
                print("Aucune entreprise")
        else:
            print(f"\n{result['message']}")
    
    def modifier_entreprise(self):
        """Modifier une entreprise"""
        self.lister_entreprises()
        
        print("\n✏️ MODIFIER UNE ENTREPRISE")
        print("-"*60)
        
        entreprise_id = input("ID de l'entreprise: ").strip()
        if not entreprise_id.isdigit():
            print("❌ ID invalide")
            return
        
        print("\n💡 Laisse vide pour ne pas modifier")
        nom = input("Nouveau nom: ").strip() or None
        wilaya = input("Nouvelle wilaya: ").strip() or None
        adresse = input("Nouvelle adresse: ").strip() or None
        telephone = input("Nouveau téléphone: ").strip() or None
        email = input("Nouveau email: ").strip() or None
        responsable = input("Nouveau responsable: ").strip() or None
        
        result = self.service.modifier_entreprise(
            int(entreprise_id), nom, wilaya, adresse, telephone, email, responsable
        )
        
        if result['success']:
            print(f"\n{result['message']}")
        else:
            print(f"\n{result['message']}")
    
    def supprimer_entreprise(self):
        """Supprimer une entreprise"""
        self.lister_entreprises()
        
        print("\n🗑️ SUPPRIMER UNE ENTREPRISE")
        print("-"*60)
        
        entreprise_id = input("ID de l'entreprise: ").strip()
        if not entreprise_id.isdigit():
            print("❌ ID invalide")
            return
        
        confirmation = input(f"⚠️ Confirmer la suppression (oui/non): ").strip().lower()
        if confirmation != 'oui':
            print("❌ Annulé")
            return
        
        result = self.service.supprimer_entreprise(int(entreprise_id))
        
        if result['success']:
            print(f"\n{result['message']}")
        else:
            print(f"\n{result['message']}")
    
    
    def menu_capteurs(self):
        """Menu de gestion des capteurs"""
        while True:
            print("\n" + "-"*60)
            print("📡 GESTION DES CAPTEURS")
            print("-"*60)
            print("[1] Ajouter un capteur")
            print("[2] Lister tous les capteurs")
            print("[3] Lister capteurs d'une entreprise")
            print("[4] Modifier un capteur")
            print("[5] Supprimer un capteur")
            print("[0] Retour")
            print("-"*60)
            
            choix = input("\nChoix: ").strip()
            
            if choix == '1':
                self.ajouter_capteur()
            elif choix == '2':
                self.lister_capteurs()
            elif choix == '3':
                self.lister_capteurs_entreprise()
            elif choix == '4':
                self.modifier_capteur()
            elif choix == '5':
                self.supprimer_capteur()
            elif choix == '0':
                break
            else:
                print("❌ Choix invalide")
    
    def ajouter_capteur(self):
        """Ajouter un capteur"""
        print("\n➕ AJOUTER UN CAPTEUR")
        print("-"*60)
        
        self.lister_entreprises()
        entreprise_id = input("\nID Entreprise: ").strip()
        
        self.lister_aliments()
        aliment_id = input("\nID Aliment: ").strip()
        
        nom = input("Nom du capteur: ").strip()
        zone = input("Zone: ").strip()
        
        if not all([entreprise_id, aliment_id, nom, zone]):
            print("❌ Tous les champs sont obligatoires")
            return
        
        result = self.service.ajouter_capteur(
            int(entreprise_id), int(aliment_id), nom, zone
        )
        
        if result['success']:
            print(f"\n{result['message']}")
            print(f"🆔 ID: {result['id']}")
        else:
            print(f"\n{result['message']}")
    
    def lister_capteurs(self, entreprise_id=None):
        """Lister les capteurs"""
        result = self.service.lister_capteurs(entreprise_id)
        
        if result['success']:
            print(f"\n📋 {result['count']} capteur(s) trouvé(s)")
            print("-"*60)
            
            if result['data']:
                headers = ['ID', 'Nom', 'Zone', 'Température', 'Humidité', 'Actif', 'Batterie']
                rows = []
                for cap in result['data']:
                    rows.append([
                        cap['id'],
                        cap['nom'][:15],
                        cap['zone'][:15],
                        f"{cap['temperature']}°C",
                        f"{cap['humidite']}%",
                        '✓' if cap['actif'] else '✗',
                        f"{cap['batterie']:.0f}%"
                    ])
                
                print(tabulate(rows, headers=headers, tablefmt='grid'))
            else:
                print("Aucun capteur")
        else:
            print(f"\n{result['message']}")
    
    def lister_capteurs_entreprise(self):
        """Lister les capteurs d'une entreprise"""
        self.lister_entreprises()
        
        entreprise_id = input("\nID Entreprise: ").strip()
        if not entreprise_id.isdigit():
            print("❌ ID invalide")
            return
        
        self.lister_capteurs(int(entreprise_id))
    
    def modifier_capteur(self):
        """Modifier un capteur"""
        self.lister_capteurs()
        
        print("\n✏️ MODIFIER UN CAPTEUR")
        print("-"*60)
        
        capteur_id = input("ID du capteur: ").strip()
        if not capteur_id.isdigit():
            print("❌ ID invalide")
            return
        
        print("\n💡 Laisse vide pour ne pas modifier")
        nom = input("Nouveau nom: ").strip() or None
        zone = input("Nouvelle zone: ").strip() or None
        aliment_id_str = input("Nouvel ID aliment: ").strip()
        aliment_id = int(aliment_id_str) if aliment_id_str else None
        actif_str = input("Actif (oui/non): ").strip().lower()
        actif = True if actif_str == 'oui' else False if actif_str == 'non' else None
        
        result = self.service.modifier_capteur(
            int(capteur_id), nom, zone, aliment_id, actif
        )
        
        if result['success']:
            print(f"\n{result['message']}")
        else:
            print(f"\n{result['message']}")
    
    def supprimer_capteur(self):
        """Supprimer un capteur"""
        self.lister_capteurs()
        
        print("\n🗑️ SUPPRIMER UN CAPTEUR")
        print("-"*60)
        
        capteur_id = input("ID du capteur: ").strip()
        if not capteur_id.isdigit():
            print("❌ ID invalide")
            return
        
        confirmation = input(f"⚠️ Confirmer la suppression (oui/non): ").strip().lower()
        if confirmation != 'oui':
            print("❌ Annulé")
            return
        
        result = self.service.supprimer_capteur(int(capteur_id))
        
        if result['success']:
            print(f"\n{result['message']}")
        else:
            print(f"\n{result['message']}")
    
    
    def menu_aliments(self):
        """Menu de gestion des aliments"""
        while True:
            print("\n" + "-"*60)
            print("🍱 GESTION DES ALIMENTS")
            print("-"*60)
            print("[1] Ajouter un aliment")
            print("[2] Lister les aliments")
            print("[0] Retour")
            print("-"*60)
            
            choix = input("\nChoix: ").strip()
            
            if choix == '1':
                self.ajouter_aliment()
            elif choix == '2':
                self.lister_aliments()
            elif choix == '0':
                break
            else:
                print("❌ Choix invalide")
    
    def ajouter_aliment(self):
        """Ajouter un aliment"""
        print("\n➕ AJOUTER UN ALIMENT")
        print("-"*60)
        
        nom = input("Nom: ").strip()
        temp_min = input("Température min (°C): ").strip()
        temp_max = input("Température max (°C): ").strip()
        hum_min = input("Humidité min (%): ").strip()
        hum_max = input("Humidité max (%): ").strip()
        
        try:
            result = self.service.ajouter_aliment(
                nom, float(temp_min), float(temp_max),
                float(hum_min), float(hum_max)
            )
            
            if result['success']:
                print(f"\n{result['message']}")
                print(f"🆔 ID: {result['id']}")
            else:
                print(f"\n{result['message']}")
        except ValueError:
            print("❌ Valeurs invalides")
    
    def lister_aliments(self):
        """Lister les aliments"""
        result = self.service.lister_aliments()
        
        if result['success']:
            print(f"\n📋 {result['count']} aliment(s)")
            print("-"*60)
            
            if result['data']:
                headers = ['ID', 'Nom', 'Temp Min', 'Temp Max', 'Hum Min', 'Hum Max']
                rows = []
                for alim in result['data']:
                    rows.append([
                        alim['id'],
                        alim['nom'][:20],
                        f"{alim['seuil_temp_min']}°C",
                        f"{alim['seuil_temp_max']}°C",
                        f"{alim['seuil_hum_min']}%",
                        f"{alim['seuil_hum_max']}%"
                    ])
                
                print(tabulate(rows, headers=headers, tablefmt='grid'))
            else:
                print("Aucun aliment")
        else:
            print(f"\n{result['message']}")
    
    
    def menu_alertes(self):
        """Menu de gestion des alertes"""
        while True:
            print("\n" + "-"*60)
            print("🚨 GESTION DES ALERTES")
            print("-"*60)
            print("[1] Lister les alertes actives")
            print("[2] Résoudre une alerte")
            print("[0] Retour")
            print("-"*60)
            
            choix = input("\nChoix: ").strip()
            
            if choix == '1':
                self.lister_alertes()
            elif choix == '2':
                self.resoudre_alerte()
            elif choix == '0':
                break
            else:
                print("❌ Choix invalide")
    
    def lister_alertes(self):
        """Lister les alertes actives"""
        result = self.service.lister_alertes_actives()
        
        if result['success']:
            print(f"\n🚨 {result['count']} alerte(s) active(s)")
            print("-"*60)
            
            if result['data']:
                headers = ['ID', 'Capteur', 'Type', 'Sévérité', 'Valeur', 'Seuil', 'Date']
                rows = []
                for alerte in result['data']:
                    rows.append([
                        alerte['id'],
                        alerte['capteur_id'],
                        alerte['type'][:20],
                        alerte['severite'],
                        alerte['valeur'],
                        alerte['seuil'],
                        alerte['date'][:19]
                    ])
                
                print(tabulate(rows, headers=headers, tablefmt='grid'))
            else:
                print("✅ Aucune alerte active")
        else:
            print(f"\n{result['message']}")
    
    def resoudre_alerte(self):
        """Résoudre une alerte"""
        self.lister_alertes()
        
        print("\n✅ RÉSOUDRE UNE ALERTE")
        print("-"*60)
        
        alerte_id = input("ID de l'alerte: ").strip()
        if not alerte_id.isdigit():
            print("❌ ID invalide")
            return
        
        action = input("Action prise: ").strip()
        commentaire = input("Commentaire (optionnel): ").strip()
        
        if not action:
            print("❌ L'action est obligatoire")
            return
        
        result = self.service.resoudre_alerte(int(alerte_id), action, commentaire)
        
        if result['success']:
            print(f"\n{result['message']}")
        else:
            print(f"\n{result['message']}")
    
    
    def afficher_statistiques(self):
        """Afficher les statistiques"""
        result = self.service.obtenir_statistiques()
        
        if result['success']:
            stats = result['data']
            print("\n" + "="*60)
            print("📈 STATISTIQUES DU SYSTÈME")
            print("="*60)
            print(f"\n🏢 Entreprises: {stats.get('total_entreprises', 0)}")
            print(f"📡 Capteurs totaux: {stats.get('total_capteurs', 0)}")
            print(f"✅ Capteurs actifs: {stats.get('capteurs_actifs', 0)}")
            print(f"🚨 Alertes actives: {stats.get('alertes_actives', 0)}")
            print(f"⚠️ Alertes critiques: {stats.get('alertes_critiques', 0)}")
            print("="*60)
        else:
            print(f"\n{result['message']}")
    
    
    def run(self):
        """Boucle principale"""
        while True:
            self.afficher_menu_principal()
            choix = input("\nChoix: ").strip()
            
            if choix == '1':
                self.menu_entreprises()
            elif choix == '2':
                self.menu_capteurs()
            elif choix == '3':
                self.menu_aliments()
            elif choix == '4':
                self.menu_alertes()
            elif choix == '5':
                self.afficher_statistiques()
            elif choix == '0':
                print("\n👋 Au revoir!")
                break
            else:
                print("❌ Choix invalide")


if __name__ == "__main__":
    print("\n🌐 Connexion au serveur RMI SensorTrack...")
    client = SensorTrackClient()
    client.run()