from fastapi import FastAPI, HTTPException, Depends, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, Column, Integer, String, Float, Boolean, DateTime, ForeignKey, JSON
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import Session, sessionmaker, relationship
from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import datetime
import json

DATABASE_URL = "sqlite:///./sensortrack.db"  # Pour PostgreSQL: "postgresql://user:password@localhost/dbname"
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class Entreprise(Base):
    __tablename__ = "entreprises"
    
    id = Column(Integer, primary_key=True, index=True)
    nom = Column(String, index=True)
    wilaya = Column(String)
    adresse = Column(String)
    telephone = Column(String)
    email = Column(String)
    responsable = Column(String)
    actif = Column(Boolean, default=True)
    derniere_connexion = Column(DateTime, default=datetime.utcnow)
    
    capteurs = relationship("Capteur", back_populates="entreprise")

class Aliment(Base):
    __tablename__ = "aliments"
    
    id = Column(Integer, primary_key=True, index=True)
    nom = Column(String, unique=True, index=True)
    seuil_temp_min = Column(Float)
    seuil_temp_max = Column(Float)
    seuil_hum_min = Column(Float)
    seuil_hum_max = Column(Float)
    color = Column(String)
    icon = Column(String)
    
    capteurs = relationship("Capteur", back_populates="aliment")

class Capteur(Base):
    __tablename__ = "capteurs"
    
    id = Column(Integer, primary_key=True, index=True)
    entreprise_id = Column(Integer, ForeignKey("entreprises.id"))
    aliment_id = Column(Integer, ForeignKey("aliments.id"))
    nom = Column(String)
    zone = Column(String)
    temperature = Column(Float, default=5.0)
    humidite = Column(Float, default=50.0)
    seuil_temp_min = Column(Float)
    seuil_temp_max = Column(Float)
    seuil_hum_min = Column(Float)
    seuil_hum_max = Column(Float)
    actif = Column(Boolean, default=True)
    batterie = Column(Float, default=100.0)
    derniere_maj = Column(DateTime, default=datetime.utcnow)
    
    entreprise = relationship("Entreprise", back_populates="capteurs")
    aliment = relationship("Aliment", back_populates="capteurs")
    mesures = relationship("Mesure", back_populates="capteur")
    alertes = relationship("Alerte", back_populates="capteur")

class Mesure(Base):
    __tablename__ = "mesures"
    
    id = Column(Integer, primary_key=True, index=True)
    capteur_id = Column(Integer, ForeignKey("capteurs.id"))
    temperature = Column(Float)
    humidite = Column(Float)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    
    capteur = relationship("Capteur", back_populates="mesures")

class Alerte(Base):
    __tablename__ = "alertes"
    
    id = Column(Integer, primary_key=True, index=True)
    capteur_id = Column(Integer, ForeignKey("capteurs.id"))
    type = Column(String)
    severite = Column(String)
    valeur = Column(Float)
    seuil = Column(Float)
    date = Column(DateTime, default=datetime.utcnow, index=True)
    resolu = Column(Boolean, default=False)
    resolution_date = Column(DateTime, nullable=True)
    action_prise = Column(String, nullable=True)
    commentaire = Column(String, nullable=True)
    historique_valeurs = Column(JSON, nullable=True)
    
    capteur = relationship("Capteur", back_populates="alertes")

Base.metadata.create_all(bind=engine)


class EntrepriseBase(BaseModel):
    nom: str
    wilaya: str
    adresse: str
    telephone: str
    email: EmailStr
    responsable: str

class EntrepriseCreate(EntrepriseBase):
    pass

class EntrepriseResponse(EntrepriseBase):
    id: int
    actif: bool
    derniere_connexion: datetime
    
    class Config:
        from_attributes = True

class AlimentBase(BaseModel):
    nom: str
    seuil_temp_min: float
    seuil_temp_max: float
    seuil_hum_min: float
    seuil_hum_max: float
    color: Optional[str] = "bg-blue-500"
    icon: Optional[str] = "📦"

class AlimentCreate(AlimentBase):
    pass

class AlimentResponse(AlimentBase):
    id: int
    
    class Config:
        from_attributes = True

class CapteurBase(BaseModel):
    entreprise_id: int
    aliment_id: int
    nom: str
    zone: str

class CapteurCreate(CapteurBase):
    pass

class CapteurUpdate(BaseModel):
    nom: Optional[str] = None
    zone: Optional[str] = None
    aliment_id: Optional[int] = None
    actif: Optional[bool] = None

class CapteurResponse(CapteurBase):
    id: int
    temperature: float
    humidite: float
    seuil_temp_min: float
    seuil_temp_max: float
    seuil_hum_min: float
    seuil_hum_max: float
    actif: bool
    batterie: float
    derniere_maj: datetime
    
    class Config:
        from_attributes = True

class MesureCreate(BaseModel):
    capteur_id: int
    temperature: float
    humidite: float

class MesureResponse(BaseModel):
    id: int
    capteur_id: int
    temperature: float
    humidite: float
    timestamp: datetime
    
    class Config:
        from_attributes = True

class AlerteResolve(BaseModel):
    action_prise: str
    commentaire: Optional[str] = None

class AlerteResponse(BaseModel):
    id: int
    capteur_id: int
    type: str
    severite: str
    valeur: float
    seuil: float
    date: datetime
    resolu: bool
    resolution_date: Optional[datetime]
    action_prise: Optional[str]
    commentaire: Optional[str]
    
    class Config:
        from_attributes = True


app = FastAPI(title="SensorTrack DZ API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()



@app.get("/")
def root():
    return {"message": "SensorTrack DZ API - Système de surveillance alimentaire"}

@app.get("/api/entreprises", response_model=List[EntrepriseResponse])
def get_entreprises(db: Session = Depends(get_db)):
    """Récupérer toutes les entreprises"""
    return db.query(Entreprise).all()

@app.get("/api/entreprises/{entreprise_id}", response_model=EntrepriseResponse)
def get_entreprise(entreprise_id: int, db: Session = Depends(get_db)):
    """Récupérer une entreprise par ID"""
    entreprise = db.query(Entreprise).filter(Entreprise.id == entreprise_id).first()
    if not entreprise:
        raise HTTPException(status_code=404, detail="Entreprise non trouvée")
    return entreprise

@app.post("/api/entreprises", response_model=EntrepriseResponse)
def create_entreprise(entreprise: EntrepriseCreate, db: Session = Depends(get_db)):
    """Créer une nouvelle entreprise"""
    db_entreprise = Entreprise(**entreprise.dict())
    db.add(db_entreprise)
    db.commit()
    db.refresh(db_entreprise)
    return db_entreprise

@app.put("/api/entreprises/{entreprise_id}", response_model=EntrepriseResponse)
def update_entreprise(entreprise_id: int, entreprise: EntrepriseCreate, db: Session = Depends(get_db)):
    """Mettre à jour une entreprise"""
    db_entreprise = db.query(Entreprise).filter(Entreprise.id == entreprise_id).first()
    if not db_entreprise:
        raise HTTPException(status_code=404, detail="Entreprise non trouvée")
    
    for key, value in entreprise.dict().items():
        setattr(db_entreprise, key, value)
    
    db.commit()
    db.refresh(db_entreprise)
    return db_entreprise

@app.delete("/api/entreprises/{entreprise_id}")
def delete_entreprise(entreprise_id: int, db: Session = Depends(get_db)):
    """Supprimer une entreprise"""
    db_entreprise = db.query(Entreprise).filter(Entreprise.id == entreprise_id).first()
    if not db_entreprise:
        raise HTTPException(status_code=404, detail="Entreprise non trouvée")
    
    db.delete(db_entreprise)
    db.commit()
    return {"message": "Entreprise supprimée avec succès"}



@app.get("/api/aliments", response_model=List[AlimentResponse])
def get_aliments(db: Session = Depends(get_db)):
    """Récupérer tous les aliments"""
    return db.query(Aliment).all()

@app.post("/api/aliments", response_model=AlimentResponse)
def create_aliment(aliment: AlimentCreate, db: Session = Depends(get_db)):
    """Créer un nouvel aliment"""
    db_aliment = Aliment(**aliment.dict())
    db.add(db_aliment)
    db.commit()
    db.refresh(db_aliment)
    return db_aliment

@app.put("/api/aliments/{aliment_id}", response_model=AlimentResponse)
def update_aliment(aliment_id: int, aliment: AlimentCreate, db: Session = Depends(get_db)):
    """Mettre à jour un aliment"""
    db_aliment = db.query(Aliment).filter(Aliment.id == aliment_id).first()
    if not db_aliment:
        raise HTTPException(status_code=404, detail="Aliment non trouvé")
    
    for key, value in aliment.dict().items():
        setattr(db_aliment, key, value)
    
    db.commit()
    db.refresh(db_aliment)
    return db_aliment

@app.delete("/api/aliments/{aliment_id}")
def delete_aliment(aliment_id: int, db: Session = Depends(get_db)):
    """Supprimer un aliment"""
    db_aliment = db.query(Aliment).filter(Aliment.id == aliment_id).first()
    if not db_aliment:
        raise HTTPException(status_code=404, detail="Aliment non trouvé")
    
    db.delete(db_aliment)
    db.commit()
    return {"message": "Aliment supprimé avec succès"}



@app.get("/api/capteurs", response_model=List[CapteurResponse])
def get_capteurs(db: Session = Depends(get_db)):
    """Récupérer tous les capteurs"""
    return db.query(Capteur).all()

@app.get("/api/capteurs/{capteur_id}", response_model=CapteurResponse)
def get_capteur(capteur_id: int, db: Session = Depends(get_db)):
    """Récupérer un capteur par ID"""
    capteur = db.query(Capteur).filter(Capteur.id == capteur_id).first()
    if not capteur:
        raise HTTPException(status_code=404, detail="Capteur non trouvé")
    return capteur

@app.get("/api/entreprises/{entreprise_id}/capteurs", response_model=List[CapteurResponse])
def get_capteurs_by_entreprise(entreprise_id: int, db: Session = Depends(get_db)):
    """Récupérer tous les capteurs d'une entreprise"""
    return db.query(Capteur).filter(Capteur.entreprise_id == entreprise_id).all()

@app.post("/api/capteurs", response_model=CapteurResponse)
def create_capteur(capteur: CapteurCreate, db: Session = Depends(get_db)):
    """Créer un nouveau capteur"""
   
    aliment = db.query(Aliment).filter(Aliment.id == capteur.aliment_id).first()
    if not aliment:
        raise HTTPException(status_code=404, detail="Aliment non trouvé")
    
    db_capteur = Capteur(
        **capteur.dict(),
        seuil_temp_min=aliment.seuil_temp_min,
        seuil_temp_max=aliment.seuil_temp_max,
        seuil_hum_min=aliment.seuil_hum_min,
        seuil_hum_max=aliment.seuil_hum_max
    )
    db.add(db_capteur)
    db.commit()
    db.refresh(db_capteur)
    return db_capteur

@app.put("/api/capteurs/{capteur_id}", response_model=CapteurResponse)
def update_capteur(capteur_id: int, capteur: CapteurUpdate, db: Session = Depends(get_db)):
    """Mettre à jour un capteur"""
    db_capteur = db.query(Capteur).filter(Capteur.id == capteur_id).first()
    if not db_capteur:
        raise HTTPException(status_code=404, detail="Capteur non trouvé")
    
    update_data = capteur.dict(exclude_unset=True)
    
  
    if "aliment_id" in update_data:
        aliment = db.query(Aliment).filter(Aliment.id == update_data["aliment_id"]).first()
        if aliment:
            update_data["seuil_temp_min"] = aliment.seuil_temp_min
            update_data["seuil_temp_max"] = aliment.seuil_temp_max
            update_data["seuil_hum_min"] = aliment.seuil_hum_min
            update_data["seuil_hum_max"] = aliment.seuil_hum_max
    
    for key, value in update_data.items():
        setattr(db_capteur, key, value)
    
    db.commit()
    db.refresh(db_capteur)
    return db_capteur

@app.delete("/api/capteurs/{capteur_id}")
def delete_capteur(capteur_id: int, db: Session = Depends(get_db)):
    """Supprimer un capteur"""
    db_capteur = db.query(Capteur).filter(Capteur.id == capteur_id).first()
    if not db_capteur:
        raise HTTPException(status_code=404, detail="Capteur non trouvé")
    
    db.delete(db_capteur)
    db.commit()
    return {"message": "Capteur supprimé avec succès"}



@app.post("/api/mesures", response_model=MesureResponse)
def create_mesure(mesure: MesureCreate, db: Session = Depends(get_db)):
    """Enregistrer une nouvelle mesure"""
  
    capteur = db.query(Capteur).filter(Capteur.id == mesure.capteur_id).first()
    if not capteur:
        raise HTTPException(status_code=404, detail="Capteur non trouvé")
    
   
    db_mesure = Mesure(**mesure.dict())
    db.add(db_mesure)
    
   
    capteur.temperature = mesure.temperature
    capteur.humidite = mesure.humidite
    capteur.derniere_maj = datetime.utcnow()
    
   
    temp_alert = mesure.temperature < capteur.seuil_temp_min or mesure.temperature > capteur.seuil_temp_max
    hum_alert = mesure.humidite < capteur.seuil_hum_min or mesure.humidite > capteur.seuil_hum_max
    
    if temp_alert or hum_alert:
        type_alerte = ""
        valeur = 0
        seuil = 0
        
        if temp_alert:
            type_alerte = "Température basse" if mesure.temperature < capteur.seuil_temp_min else "Température élevée"
            valeur = mesure.temperature
            seuil = capteur.seuil_temp_min if mesure.temperature < capteur.seuil_temp_min else capteur.seuil_temp_max
        else:
            type_alerte = "Humidité basse" if mesure.humidite < capteur.seuil_hum_min else "Humidité élevée"
            valeur = mesure.humidite
            seuil = capteur.seuil_hum_min if mesure.humidite < capteur.seuil_hum_min else capteur.seuil_hum_max
        
       
        diff = abs(valeur - seuil)
        if diff > 5:
            severite = "Critique"
        elif diff > 2:
            severite = "Élevée"
        else:
            severite = "Moyenne"
        
        
        existing_alert = db.query(Alerte).filter(
            Alerte.capteur_id == mesure.capteur_id,
            Alerte.type == type_alerte,
            Alerte.resolu == False
        ).first()
        
        if not existing_alert:
            alerte = Alerte(
                capteur_id=mesure.capteur_id,
                type=type_alerte,
                severite=severite,
                valeur=valeur,
                seuil=seuil
            )
            db.add(alerte)
    
    db.commit()
    db.refresh(db_mesure)
    return db_mesure

@app.get("/api/mesures/{capteur_id}", response_model=List[MesureResponse])
def get_mesures(capteur_id: int, limit: int = 50, db: Session = Depends(get_db)):
    """Récupérer les mesures d'un capteur"""
    return db.query(Mesure).filter(Mesure.capteur_id == capteur_id)\
        .order_by(Mesure.timestamp.desc()).limit(limit).all()



@app.get("/api/alertes/actives", response_model=List[AlerteResponse])
def get_alertes_actives(db: Session = Depends(get_db)):
    """Récupérer toutes les alertes actives"""
    return db.query(Alerte).filter(Alerte.resolu == False)\
        .order_by(Alerte.date.desc()).all()

@app.get("/api/alertes/historique", response_model=List[AlerteResponse])
def get_alertes_historique(limit: int = 100, db: Session = Depends(get_db)):
    """Récupérer l'historique des alertes"""
    return db.query(Alerte).order_by(Alerte.date.desc()).limit(limit).all()

@app.post("/api/alertes/{alerte_id}/resoudre", response_model=AlerteResponse)
def resoudre_alerte(alerte_id: int, resolution: AlerteResolve, db: Session = Depends(get_db)):
    """Résoudre une alerte"""
    alerte = db.query(Alerte).filter(Alerte.id == alerte_id).first()
    if not alerte:
        raise HTTPException(status_code=404, detail="Alerte non trouvée")
    
    alerte.resolu = True
    alerte.resolution_date = datetime.utcnow()
    alerte.action_prise = resolution.action_prise
    alerte.commentaire = resolution.commentaire
    
    db.commit()
    db.refresh(alerte)
    return alerte



@app.get("/api/statistiques/dashboard")
def get_statistiques_dashboard(db: Session = Depends(get_db)):
    """Récupérer les statistiques du dashboard"""
    total_entreprises = db.query(Entreprise).count()
    total_capteurs = db.query(Capteur).count()
    capteurs_actifs = db.query(Capteur).filter(Capteur.actif == True).count()
    alertes_actives = db.query(Alerte).filter(Alerte.resolu == False).count()
    alertes_critiques = db.query(Alerte).filter(
        Alerte.resolu == False,
        Alerte.severite == "Critique"
    ).count()
    
    return {
        "total_entreprises": total_entreprises,
        "total_capteurs": total_capteurs,
        "capteurs_actifs": capteurs_actifs,
        "alertes_actives": alertes_actives,
        "alertes_critiques": alertes_critiques
    }



class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except:
                pass

manager = ConnectionManager()

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
           
            await manager.broadcast({"message": data})
    except WebSocketDisconnect:
        manager.disconnect(websocket)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)