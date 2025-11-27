import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { AlertTriangle, Thermometer, Droplets, MapPin, Bell, Settings, History, Plus, Edit2, Trash2, Home, Download, Search, X, Save, CheckCircle, Activity, Building2, Cpu, Package, Database, Moon, Sun } from 'lucide-react';


const API_URL = 'http://localhost:8000/api';

const api = {
    getEntreprises: async () => {
        const res = await fetch(`${API_URL}/entreprises`);
        return res.json();
    },
    createEntreprise: async (data) => {
        const res = await fetch(`${API_URL}/entreprises`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        return res.json();
    },
    updateEntreprise: async (id, data) => {
        const res = await fetch(`${API_URL}/entreprises/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        return res.json();
    },
    deleteEntreprise: async (id) => {
        await fetch(`${API_URL}/entreprises/${id}`, { method: 'DELETE' });
    },
    getCapteurs: async () => {
        const res = await fetch(`${API_URL}/capteurs`);
        return res.json();
    },
    getCapteursByEntreprise: async (entrepriseId) => {
        const res = await fetch(`${API_URL}/entreprises/${entrepriseId}/capteurs`);
        return res.json();
    },
    createCapteur: async (data) => {
        const res = await fetch(`${API_URL}/capteurs`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        return res.json();
    },
    updateCapteur: async (id, data) => {
        const res = await fetch(`${API_URL}/capteurs/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        return res.json();
    },
    deleteCapteur: async (id) => {
        await fetch(`${API_URL}/capteurs/${id}`, { method: 'DELETE' });
    },
    getMesures: async (capteurId, limit = 50) => {
        const res = await fetch(`${API_URL}/mesures/${capteurId}?limit=${limit}`);
        return res.json();
    },
    getAlertesActives: async () => {
        const res = await fetch(`${API_URL}/alertes/actives`);
        return res.json();
    },
    getAlertesHistorique: async (limit = 100) => {
        const res = await fetch(`${API_URL}/alertes/historique?limit=${limit}`);
        return res.json();
    },
    resoudreAlerte: async (id, data) => {
        const res = await fetch(`${API_URL}/alertes/${id}/resoudre`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        return res.json();
    },
    getAliments: async () => {
        const res = await fetch(`${API_URL}/aliments`);
        return res.json();
    },
    createAliment: async (data) => {
        const res = await fetch(`${API_URL}/aliments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        return res.json();
    },
    updateAliment: async (id, data) => {
        const res = await fetch(`${API_URL}/aliments/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        return res.json();
    },
    deleteAliment: async (id) => {
        await fetch(`${API_URL}/aliments/${id}`, { method: 'DELETE' });
    },
    getStatistiques: async () => {
        const res = await fetch(`${API_URL}/statistiques/dashboard`);
        return res.json();
    }
};

const App = () => {
    const [page, setPage] = useState('dashboard');
    const [entreprises, setEntreprises] = useState([]);
    const [aliments, setAliments] = useState([]);
    const [alertesActives, setAlertesActives] = useState([]);
    const [historiqueAlertes, setHistoriqueAlertes] = useState([]);
    const [statistiques, setStatistiques] = useState({});
    const [selectedEntreprise, setSelectedEntreprise] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterSeverite, setFilterSeverite] = useState('Tous');
    const [filterType, setFilterType] = useState('Tous');
    const [dateDebut, setDateDebut] = useState('');
    const [dateFin, setDateFin] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [modalType, setModalType] = useState('');
    const [selectedAlerte, setSelectedAlerte] = useState(null);
    const [formData, setFormData] = useState({});
    const [adminTab, setAdminTab] = useState('entreprises');
    const [darkMode, setDarkMode] = useState(false);
    const [loading, setLoading] = useState(true);
    const [mesuresHistory, setMesuresHistory] = useState({});

    useEffect(() => {
        loadAllData();
    }, []);

    const loadAllData = async () => {
        try {
            setLoading(true);
            const [entreprisesData, alimentsData, alertesActivesData, alertesHistoriqueData, stats] = await Promise.all([
                api.getEntreprises(),
                api.getAliments(),
                api.getAlertesActives(),
                api.getAlertesHistorique(200),
                api.getStatistiques()
            ]);

            setAliments(alimentsData);
            setAlertesActives(alertesActivesData);
            setHistoriqueAlertes(alertesHistoriqueData);
            setStatistiques(stats);

            const capteursPromises = entreprisesData.map(ent => api.getCapteursByEntreprise(ent.id));
            const capteursData = await Promise.all(capteursPromises);

            const entreprisesAvecCapteurs = entreprisesData.map((ent, index) => ({
                ...ent,
                capteurs: capteursData[index] || []
            }));

            setEntreprises(entreprisesAvecCapteurs);

            const allCapteurs = capteursData.flat();
            const mesuresPromises = allCapteurs.map(cap => api.getMesures(cap.id, 20));
            const mesuresData = await Promise.all(mesuresPromises);

            const mesuresMap = {};
            allCapteurs.forEach((cap, index) => {
                mesuresMap[cap.id] = mesuresData[index] || [];
            });
            setMesuresHistory(mesuresMap);

            setLoading(false);
        } catch (error) {
            console.error('Erreur chargement:', error);
            setLoading(false);
        }
    };

    useEffect(() => {
        const interval = setInterval(() => {
            loadAllData();
        }, 50000);
        return () => clearInterval(interval);
    }, []);

    const generateChartData = (capteur) => {
        const mesures = mesuresHistory[capteur.id] || [];

        if (mesures.length > 0) {
            return mesures.slice(-12).reverse().map(m => ({
                time: new Date(m.timestamp).toLocaleTimeString('fr-DZ', { hour: '2-digit', minute: '2-digit' }),
                température: parseFloat(m.temperature),
                humidité: parseFloat(m.humidite),
                seuilTempMax: capteur.seuil_temp_max,
                seuilTempMin: capteur.seuil_temp_min
            }));
        }

        const data = [];
        for (let i = 11; i >= 0; i--) {
            const time = new Date();
            time.setMinutes(time.getMinutes() - i * 5);
            data.push({
                time: time.toLocaleTimeString('fr-DZ', { hour: '2-digit', minute: '2-digit' }),
                température: parseFloat((capteur.temperature + (Math.random() - 0.5) * 2).toFixed(1)),
                humidité: parseFloat((capteur.humidite + (Math.random() - 0.5) * 5).toFixed(1)),
                seuilTempMax: capteur.seuil_temp_max,
                seuilTempMin: capteur.seuil_temp_min
            });
        }
        return data;
    };

    const ajouterEntreprise = async () => {
        if (!formData.nom || !formData.wilaya || !formData.adresse || !formData.telephone || !formData.email || !formData.responsable) {
            alert('Veuillez remplir tous les champs obligatoires');
            return;
        }
        try {
            await api.createEntreprise(formData);
            await loadAllData();
            setShowModal(false);
            setFormData({});
            alert('✓ Entreprise ajoutée avec succès !');
        } catch (error) {
            console.error('Erreur:', error);
            alert('Erreur lors de l\'ajout');
        }
    };

    const sauvegarderEntreprise = async () => {
        if (!formData.nom || !formData.wilaya || !formData.adresse || !formData.telephone || !formData.email || !formData.responsable) {
            alert('Veuillez remplir tous les champs obligatoires');
            return;
        }
        try {
            await api.updateEntreprise(formData.id, formData);
            await loadAllData();
            setShowModal(false);
            setFormData({});
            alert('✓ Entreprise modifiée avec succès !');
        } catch (error) {
            console.error('Erreur:', error);
            alert('Erreur lors de la modification');
        }
    };

    const supprimerEntreprise = async (id) => {
        if (window.confirm('Êtes-vous sûr de vouloir supprimer cette entreprise ?')) {
            try {
                await api.deleteEntreprise(id);
                await loadAllData();
            } catch (error) {
                console.error('Erreur:', error);
                alert('Erreur lors de la suppression');
            }
        }
    };

    const ajouterCapteur = async () => {
        if (!formData.entreprise_id || !formData.nom || !formData.zone || !formData.aliment_id) {
            alert('Veuillez remplir tous les champs obligatoires');
            return;
        }
        try {
            await api.createCapteur({
                entreprise_id: parseInt(formData.entreprise_id),
                aliment_id: parseInt(formData.aliment_id),
                nom: formData.nom,
                zone: formData.zone
            });
            await loadAllData();
            setShowModal(false);
            setFormData({});
            alert('✓ Capteur ajouté avec succès !');
        } catch (error) {
            console.error('Erreur:', error);
            alert('Erreur lors de l\'ajout');
        }
    };

    const sauvegarderCapteur = async () => {
        if (!formData.nom || !formData.zone || !formData.aliment_id) {
            alert('Veuillez remplir tous les champs obligatoires');
            return;
        }
        try {
            await api.updateCapteur(formData.id, {
                nom: formData.nom,
                zone: formData.zone,
                aliment_id: parseInt(formData.aliment_id)
            });
            await loadAllData();
            setShowModal(false);
            setFormData({});
            alert('✓ Capteur modifié avec succès !');
        } catch (error) {
            console.error('Erreur:', error);
            alert('Erreur lors de la modification');
        }
    };

    const supprimerCapteur = async (id) => {
        if (window.confirm('Êtes-vous sûr de vouloir supprimer ce capteur ?')) {
            try {
                await api.deleteCapteur(id);
                await loadAllData();
            } catch (error) {
                console.error('Erreur:', error);
            }
        }
    };

    const ajouterAliment = async () => {
        if (!formData.nom || !formData.seuil_temp_min || !formData.seuil_temp_max || !formData.seuil_hum_min || !formData.seuil_hum_max) {
            alert('Veuillez remplir tous les champs obligatoires');
            return;
        }
        try {
            await api.createAliment({
                nom: formData.nom,
                seuil_temp_min: parseFloat(formData.seuil_temp_min),
                seuil_temp_max: parseFloat(formData.seuil_temp_max),
                seuil_hum_min: parseFloat(formData.seuil_hum_min),
                seuil_hum_max: parseFloat(formData.seuil_hum_max),
                color: `bg-${['blue', 'red', 'green', 'purple'][Math.floor(Math.random() * 4)]}-500`,
                icon: '📦'
            });
            await loadAllData();
            setShowModal(false);
            setFormData({});
            alert('✓ Aliment ajouté avec succès !');
        } catch (error) {
            console.error('Erreur:', error);
        }
    };

    const sauvegarderAliment = async () => {
        if (!formData.nom || !formData.seuil_temp_min || !formData.seuil_temp_max || !formData.seuil_hum_min || !formData.seuil_hum_max) {
            alert('Veuillez remplir tous les champs obligatoires');
            return;
        }
        try {
            await api.updateAliment(formData.id, {
                nom: formData.nom,
                seuil_temp_min: parseFloat(formData.seuil_temp_min),
                seuil_temp_max: parseFloat(formData.seuil_temp_max),
                seuil_hum_min: parseFloat(formData.seuil_hum_min),
                seuil_hum_max: parseFloat(formData.seuil_hum_max),
                color: formData.color,
                icon: formData.icon
            });
            await loadAllData();
            setShowModal(false);
            setFormData({});
            alert('✓ Aliment modifié avec succès !');
        } catch (error) {
            console.error('Erreur:', error);
        }
    };

    const supprimerAliment = async (id) => {
        if (window.confirm('Êtes-vous sûr de vouloir supprimer cet aliment ?')) {
            try {
                await api.deleteAliment(id);
                await loadAllData();
            } catch (error) {
                console.error('Erreur:', error);
            }
        }
    };

    const resoudreAlerte = async (alerteId, action_prise = '', commentaire = '') => {
        try {
            await api.resoudreAlerte(alerteId, { action_prise, commentaire });
            await loadAllData();
            setShowModal(false);
            setSelectedAlerte(null);
            setFormData({});
        } catch (error) {
            console.error('Erreur:', error);
        }
    };

    const modifierEntreprise = (entreprise) => {
        setFormData({
            id: entreprise.id,
            nom: entreprise.nom,
            wilaya: entreprise.wilaya,
            adresse: entreprise.adresse,
            telephone: entreprise.telephone,
            email: entreprise.email,
            responsable: entreprise.responsable
        });
        setModalType('editEntreprise');
        setShowModal(true);
    };

    const modifierCapteur = (entrepriseId, capteur) => {
        setFormData({
            id: capteur.id,
            entrepriseId: entrepriseId,
            nom: capteur.nom,
            zone: capteur.zone,
            aliment_id: capteur.aliment_id
        });
        setModalType('editCapteur');
        setShowModal(true);
    };

    const modifierAliment = (aliment) => {
        setFormData({
            id: aliment.id,
            nom: aliment.nom,
            seuil_temp_min: aliment.seuil_temp_min,
            seuil_temp_max: aliment.seuil_temp_max,
            seuil_hum_min: aliment.seuil_hum_min,
            seuil_hum_max: aliment.seuil_hum_max,
            color: aliment.color,
            icon: aliment.icon
        });
        setModalType('editAliment');
        setShowModal(true);
    };

    const exportData = () => {
        const data = {
            entreprises,
            alertesActives,
            historiqueAlertes,
            dateExport: new Date().toISOString()
        };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sensortrack-export-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
    };

    const getAlimentInfo = (capteur) => {
        return aliments.find(a => a.id === capteur.aliment_id) || { nom: 'Non défini', icon: '📦' };
    };

    const filteredHistorique = historiqueAlertes.filter(alerte => {
        const matchSearch = searchTerm === '' ||
            (alerte.capteur_id && alerte.capteur_id.toString().includes(searchTerm)) ||
            (alerte.type && alerte.type.toLowerCase().includes(searchTerm.toLowerCase()));
        const matchSeverite = filterSeverite === 'Tous' || alerte.severite === filterSeverite;
        const matchType = filterType === 'Tous' || alerte.type === filterType;
        let matchDate = true;
        if (dateDebut && dateFin) {
            const alerteDate = new Date(alerte.date);
            matchDate = alerteDate >= new Date(dateDebut) && alerteDate <= new Date(dateFin);
        }
        return matchSearch && matchSeverite && matchType && matchDate;
    });

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-cyan-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-emerald-600 mx-auto mb-4"></div>
                    <p className="text-xl font-semibold text-gray-700">Chargement des données...</p>
                </div>
            </div>
        );
    }

    const renderDashboard = () => (
        <div className="space-y-6">
            <div className="bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-600 rounded-2xl p-8 text-white shadow-2xl">
                <div className="flex items-center gap-4 mb-4">
                    <div className="bg-white/20 backdrop-blur-sm p-4 rounded-xl">
                        <Thermometer size={40} />
                    </div>
                    <div>
                        <h1 className="text-4xl font-bold mb-2">Food Safety Monitor</h1>
                        <p className="text-emerald-50 text-lg">Surveillance en temps réel - Réseau national algérien</p>
                    </div>
                </div>
                <div className="flex gap-6 mt-6">
                    <div className="bg-white/10 backdrop-blur-sm px-6 py-3 rounded-xl">
                        <span className="text-emerald-100 text-sm">Dernière mise à jour</span>
                        <p className="font-semibold text-lg">{new Date().toLocaleTimeString('fr-DZ')}</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white transform hover:scale-105 transition-transform">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-blue-100 text-sm font-medium mb-1">Entreprises</p>
                            <p className="text-4xl font-bold">{statistiques.total_entreprises || 0}</p>
                            <p className="text-blue-100 text-xs mt-1">Points de vente actifs</p>
                        </div>
                        <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
                            <Building2 size={32} />
                        </div>
                    </div>
                </div>

                <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white transform hover:scale-105 transition-transform">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-purple-100 text-sm font-medium mb-1">Capteurs</p>
                            <p className="text-4xl font-bold">{statistiques.capteurs_actifs || 0}</p>
                            <p className="text-purple-100 text-xs mt-1">sur {statistiques.total_capteurs || 0} capteurs</p>
                        </div>
                        <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
                            <Cpu size={32} />
                        </div>
                    </div>
                </div>

                <div className="bg-gradient-to-br from-rose-500 to-rose-600 rounded-xl shadow-lg p-6 text-white transform hover:scale-105 transition-transform">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-rose-100 text-sm font-medium mb-1">Alertes Actives</p>
                            <p className="text-4xl font-bold">{statistiques.alertes_actives || 0}</p>
                            <p className="text-rose-100 text-xs mt-1">{statistiques.alertes_critiques || 0} critiques</p>
                        </div>
                        <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
                            <AlertTriangle size={32} />
                        </div>
                    </div>
                </div>

                <div className="bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl shadow-lg p-6 text-white transform hover:scale-105 transition-transform">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-amber-100 text-sm font-medium mb-1">Historique</p>
                            <p className="text-4xl font-bold">{historiqueAlertes.length}</p>
                            <p className="text-amber-100 text-xs mt-1">Total des alertes</p>
                        </div>
                        <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
                            <History size={32} />
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {entreprises.map(entreprise => (
                    <div key={entreprise.id} className={`rounded-2xl shadow-lg hover:shadow-2xl transition-all p-6 border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
                        <div className="flex items-center justify-between mb-5">
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                    <div className="bg-gradient-to-br from-emerald-400 to-teal-500 p-2 rounded-lg">
                                        <MapPin className="text-white" size={20} />
                                    </div>
                                    <h3 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>{entreprise.nom}</h3>
                                </div>
                                <p className={`text-sm ml-11 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{entreprise.wilaya}</p>
                            </div>
                            <button
                                onClick={() => {
                                    setSelectedEntreprise(entreprise);
                                    setPage('details');
                                }}
                                className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-lg hover:from-emerald-600 hover:to-teal-700 shadow-md transition-all"
                            >
                                Voir
                            </button>
                        </div>

                        <div className="grid grid-cols-2 gap-3 mb-4">
                            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-3 rounded-xl">
                                <p className="text-xs text-gray-600 mb-1">Capteurs totaux</p>
                                <p className="text-2xl font-bold text-blue-600">{entreprise.capteurs?.length || 0}</p>
                            </div>
                            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 p-3 rounded-xl">
                                <p className="text-xs text-gray-600 mb-1">Capteurs actifs</p>
                                <p className="text-2xl font-bold text-emerald-600">{entreprise.capteurs?.filter(c => c.actif).length || 0}</p>
                            </div>
                        </div>

                        <div className="space-y-3">
                            {(entreprise.capteurs || []).slice(0, 3).map(capteur => {
                                const tempAlert = capteur.temperature < capteur.seuil_temp_min || capteur.temperature > capteur.seuil_temp_max;
                                const humAlert = capteur.humidite < capteur.seuil_hum_min || capteur.humidite > capteur.seuil_hum_max;
                                const hasAlert = tempAlert || humAlert;
                                const alimentInfo = getAlimentInfo(capteur);

                                return (
                                    <div
                                        key={capteur.id}
                                        className={`p-4 rounded-xl transition-all ${!capteur.actif ? (darkMode ? 'bg-gray-700 border-2 border-gray-600' : 'bg-gray-100 border-2 border-gray-300') :
                                            hasAlert ? 'bg-gradient-to-r from-rose-50 to-red-50 border-2 border-rose-400' :
                                                (darkMode ? 'bg-gray-700 border-2 border-gray-600' : 'bg-gradient-to-br from-gray-50 to-slate-50 border-2 border-gray-200')
                                            }`}
                                    >
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="flex-1">
                                                <p className={`font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>{capteur.nom}</p>
                                                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                                    {capteur.zone} • {alimentInfo.icon} {alimentInfo.nom}
                                                </p>
                                            </div>
                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${capteur.actif ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-600'}`}>
                                                {capteur.actif ? '● Actif' : '○ Inactif'}
                                            </span>
                                        </div>
                                        <div className="grid grid-cols-3 gap-2">
                                            <div className="flex items-center gap-2">
                                                <div className={`p-1.5 rounded-lg ${tempAlert ? 'bg-rose-100' : 'bg-blue-100'}`}>
                                                    <Thermometer className={tempAlert ? 'text-rose-600' : 'text-blue-600'} size={16} />
                                                </div>
                                                <div>
                                                    <p className="text-xs text-gray-500">Temp</p>
                                                    <p className={`text-sm font-bold ${tempAlert ? 'text-rose-600' : 'text-gray-800'}`}>
                                                        {capteur.temperature}°C
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <div className={`p-1.5 rounded-lg ${humAlert ? 'bg-rose-100' : 'bg-cyan-100'}`}>
                                                    <Droplets className={humAlert ? 'text-rose-600' : 'text-cyan-600'} size={16} />
                                                </div>
                                                <div>
                                                    <p className="text-xs text-gray-500">Hum</p>
                                                    <p className={`text-sm font-bold ${humAlert ? 'text-rose-600' : 'text-gray-800'}`}>
                                                        {capteur.humidite}%
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <div className="p-1.5 rounded-lg bg-amber-100">
                                                    <span className="text-amber-600 text-xs">🔋</span>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-gray-500">Bat</p>
                                                    <p className="text-sm font-bold text-gray-800">{capteur.batterie?.toFixed(0) || 100}%</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                            {(entreprise.capteurs?.length || 0) > 3 && (
                                <button
                                    onClick={() => {
                                        setSelectedEntreprise(entreprise);
                                        setPage('details');
                                    }}
                                    className="w-full text-sm text-emerald-600 hover:text-emerald-700 font-semibold py-2 hover:bg-emerald-50 rounded-lg transition-all"
                                >
                                    + Voir tous les {entreprise.capteurs.length} capteurs
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );

    const renderDetails = () => {
        if (!selectedEntreprise) return null;

        return (
            <div className="space-y-6">
                <div className="flex items-center justify-between bg-white rounded-2xl shadow-lg p-6">
                    <button
                        onClick={() => setPage('dashboard')}
                        className="px-5 py-3 bg-gradient-to-r from-gray-600 to-gray-700 text-white rounded-xl hover:from-gray-700 hover:to-gray-800 flex items-center gap-2 shadow-md transition-all"
                    >
                        <Home size={20} /> Retour
                    </button>
                    <div className="text-center">
                        <h2 className="text-3xl font-bold text-gray-800">{selectedEntreprise.nom}</h2>
                        <p className="text-gray-600 mt-1">{selectedEntreprise.wilaya}</p>
                    </div>
                    <button
                        onClick={exportData}
                        className="px-5 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl hover:from-emerald-600 hover:to-teal-700 flex items-center gap-2 shadow-md transition-all"
                    >
                        <Download size={20} /> Exporter
                    </button>
                </div>

                <div className="bg-white rounded-2xl shadow-lg p-6">
                    <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <Building2 className="text-emerald-600" size={24} />
                        Informations de l'entreprise
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-4 rounded-xl">
                            <p className="text-sm text-gray-600 mb-1">Adresse</p>
                            <p className="font-semibold text-gray-800">{selectedEntreprise.adresse}</p>
                        </div>
                        <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 rounded-xl">
                            <p className="text-sm text-gray-600 mb-1">Téléphone</p>
                            <p className="font-semibold text-gray-800">{selectedEntreprise.telephone}</p>
                        </div>
                        <div className="bg-gradient-to-br from-emerald-50 to-teal-50 p-4 rounded-xl">
                            <p className="text-sm text-gray-600 mb-1">Email</p>
                            <p className="font-semibold text-gray-800">{selectedEntreprise.email}</p>
                        </div>
                        <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-4 rounded-xl">
                            <p className="text-sm text-gray-600 mb-1">Responsable</p>
                            <p className="font-semibold text-gray-800">{selectedEntreprise.responsable}</p>
                        </div>
                        <div className="bg-gradient-to-br from-rose-50 to-red-50 p-4 rounded-xl">
                            <p className="text-sm text-gray-600 mb-1">Nombre de capteurs</p>
                            <p className="font-semibold text-gray-800">{selectedEntreprise.capteurs?.length || 0}</p>
                        </div>
                        <div className="bg-gradient-to-br from-indigo-50 to-blue-50 p-4 rounded-xl">
                            <p className="text-sm text-gray-600 mb-1">Dernière connexion</p>
                            <p className="font-semibold text-gray-800">{new Date(selectedEntreprise.derniere_connexion).toLocaleString('fr-DZ')}</p>
                        </div>
                    </div>
                </div>

                {(selectedEntreprise.capteurs || []).map(capteur => {
                    const alimentInfo = getAlimentInfo(capteur);
                    return (
                        <div key={capteur.id} className="bg-white rounded-2xl shadow-lg p-6">
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h3 className="text-2xl font-bold text-gray-800">{capteur.nom}</h3>
                                    <p className="text-gray-600 mt-1">{capteur.zone} • {alimentInfo.icon} {alimentInfo.nom}</p>
                                </div>
                                <span className={`px-4 py-2 rounded-xl text-sm font-semibold ${capteur.actif ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                    {capteur.actif ? '● Actif' : '○ Inactif'}
                                </span>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
                                <div className="bg-gradient-to-br from-blue-500 to-cyan-600 p-5 rounded-xl text-white shadow-md">
                                    <p className="text-blue-100 text-sm mb-1">Température</p>
                                    <p className="text-3xl font-bold">{capteur.temperature}°C</p>
                                    <p className="text-blue-100 text-xs mt-2">Actuelle</p>
                                </div>
                                <div className="bg-gradient-to-br from-cyan-500 to-teal-600 p-5 rounded-xl text-white shadow-md">
                                    <p className="text-cyan-100 text-sm mb-1">Humidité</p>
                                    <p className="text-3xl font-bold">{capteur.humidite}%</p>
                                    <p className="text-cyan-100 text-xs mt-2">Actuelle</p>
                                </div>
                                <div className="bg-gradient-to-br from-orange-500 to-amber-600 p-5 rounded-xl text-white shadow-md">
                                    <p className="text-orange-100 text-sm mb-1">Seuil Temp</p>
                                    <p className="text-lg font-bold">
                                        {capteur.seuil_temp_min}°C<br />{capteur.seuil_temp_max}°C
                                    </p>
                                </div>
                                <div className="bg-gradient-to-br from-purple-500 to-pink-600 p-5 rounded-xl text-white shadow-md">
                                    <p className="text-purple-100 text-sm mb-1">Seuil Hum</p>
                                    <p className="text-lg font-bold">
                                        {capteur.seuil_hum_min}%<br />{capteur.seuil_hum_max}%
                                    </p>
                                </div>
                                <div className="bg-gradient-to-br from-yellow-500 to-orange-600 p-5 rounded-xl text-white shadow-md">
                                    <p className="text-yellow-100 text-sm mb-1">Batterie</p>
                                    <p className="text-3xl font-bold">{capteur.batterie?.toFixed(0) || 100}%</p>
                                    <p className="text-yellow-100 text-xs mt-2">Charge</p>
                                </div>
                            </div>

                            <div className="bg-gradient-to-br from-gray-50 to-slate-50 p-6 rounded-xl border-2 border-gray-200">
                                <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                                    <Activity className="text-emerald-600" size={20} />
                                    Évolution des mesures en temps réel
                                </h4>
                                <ResponsiveContainer width="100%" height={300}>
                                    <LineChart data={generateChartData(capteur)}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                        <XAxis dataKey="time" stroke="#6b7280" />
                                        <YAxis stroke="#6b7280" />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: '#fff',
                                                border: '2px solid #10b981',
                                                borderRadius: '12px',
                                                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                                            }}
                                        />
                                        <Legend />
                                        <Line type="monotone" dataKey="température" stroke="#3b82f6" strokeWidth={3} name="Température (°C)" dot={{ fill: '#3b82f6', r: 4 }} />
                                        <Line type="monotone" dataKey="humidité" stroke="#10b981" strokeWidth={3} name="Humidité (%)" dot={{ fill: '#10b981', r: 4 }} />
                                        <Line type="monotone" dataKey="seuilTempMax" stroke="#ef4444" strokeDasharray="5 5" strokeWidth={2} name="Seuil Max" />
                                        <Line type="monotone" dataKey="seuilTempMin" stroke="#ef4444" strokeDasharray="5 5" strokeWidth={2} name="Seuil Min" />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    const renderAlertes = () => (
        <div className="space-y-6">
            <div className="bg-gradient-to-br from-rose-500 via-red-600 to-pink-600 rounded-2xl p-8 text-white shadow-2xl">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="bg-white/20 backdrop-blur-sm p-4 rounded-xl">
                            <Bell size={40} />
                        </div>
                        <div>
                            <h2 className="text-3xl font-bold">Alertes Actives</h2>
                            <p className="text-rose-100 text-lg mt-1">{alertesActives.length} alerte(s) nécessitant une attention</p>
                        </div>
                    </div>
                    <button
                        onClick={exportData}
                        className="px-5 py-3 bg-white text-rose-600 rounded-xl hover:bg-rose-50 flex items-center gap-2 shadow-lg transition-all font-semibold"
                    >
                        <Download size={20} /> Exporter
                    </button>
                </div>
            </div>

            {alertesActives.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-lg p-16 text-center">
                    <div className="bg-gradient-to-br from-emerald-100 to-teal-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle className="text-emerald-600" size={48} />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">Tout est en ordre !</h3>
                    <p className="text-gray-500 text-lg">Aucune alerte active - Tous les systèmes fonctionnent normalement</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {alertesActives.map(alerte => {
                        const severiteStyle = {
                            'Critique': 'from-red-600 to-rose-700 border-red-500',
                            'Élevée': 'from-orange-500 to-amber-600 border-orange-400',
                            'Moyenne': 'from-yellow-500 to-amber-500 border-yellow-400',
                            'Faible': 'from-blue-500 to-cyan-600 border-blue-400'
                        };

                        return (
                            <div key={alerte.id} className={`bg-gradient-to-r ${severiteStyle[alerte.severite]} rounded-2xl shadow-xl p-6 text-white border-l-8`}>
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
                                                <AlertTriangle size={28} />
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-bold">{alerte.type}</h3>
                                                <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-white/30 backdrop-blur-sm mt-1">
                                                    {alerte.severite}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
                                            <div className="bg-white/10 backdrop-blur-sm p-3 rounded-xl">
                                                <p className="text-white/70 text-xs mb-1">Capteur ID</p>
                                                <p className="font-bold">{alerte.capteur_id}</p>
                                            </div>
                                            <div className="bg-white/10 backdrop-blur-sm p-3 rounded-xl">
                                                <p className="text-white/70 text-xs mb-1">Type</p>
                                                <p className="font-bold">{alerte.type}</p>
                                            </div>
                                            <div className="bg-white/10 backdrop-blur-sm p-3 rounded-xl">
                                                <p className="text-white/70 text-xs mb-1">Valeur / Seuil</p>
                                                <p className="font-bold text-lg">{alerte.valeur} / {alerte.seuil}</p>
                                            </div>
                                            <div className="bg-white/10 backdrop-blur-sm p-3 rounded-xl">
                                                <p className="text-white/70 text-xs mb-1">Date</p>
                                                <p className="font-bold text-sm">{new Date(alerte.date).toLocaleString('fr-DZ')}</p>
                                            </div>
                                            <div className="bg-white/10 backdrop-blur-sm p-3 rounded-xl">
                                                <p className="text-white/70 text-xs mb-1">Il y a</p>
                                                <p className="font-bold">{Math.floor((new Date() - new Date(alerte.date)) / 60000)} min</p>
                                            </div>
                                        </div>
                                        <p className="text-white/80 text-sm">
                                            🕐 Déclenchée le {new Date(alerte.date).toLocaleString('fr-DZ')}
                                        </p>
                                    </div>
                                    <div className="ml-6 flex flex-col gap-3">
                                        <button
                                            onClick={() => {
                                                setSelectedAlerte(alerte);
                                                setModalType('resolve');
                                                setShowModal(true);
                                            }}
                                            className="px-5 py-3 bg-white text-emerald-600 rounded-xl hover:bg-emerald-50 font-semibold shadow-lg transition-all whitespace-nowrap"
                                        >
                                            ✓ Résoudre
                                        </button>
                                        <button
                                            onClick={() => {
                                                setSelectedAlerte(alerte);
                                                setModalType('view');
                                                setShowModal(true);
                                            }}
                                            className="px-5 py-3 bg-white/20 backdrop-blur-sm hover:bg-white/30 rounded-xl font-semibold transition-all whitespace-nowrap"
                                        >
                                            → Détails
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );

    const renderHistorique = () => (
        <div className="space-y-6">
            <div className="bg-gradient-to-br from-amber-500 via-orange-600 to-yellow-600 rounded-2xl p-8 text-white shadow-2xl">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="bg-white/20 backdrop-blur-sm p-4 rounded-xl">
                            <History size={40} />
                        </div>
                        <div>
                            <h2 className="text-3xl font-bold">Historique des Alertes</h2>
                            <p className="text-amber-100 text-lg mt-1">{historiqueAlertes.length} alertes enregistrées dans le système</p>
                        </div>
                    </div>
                    <button
                        onClick={exportData}
                        className="px-5 py-3 bg-white text-amber-600 rounded-xl hover:bg-amber-50 flex items-center gap-2 shadow-lg transition-all font-semibold"
                    >
                        <Download size={20} /> Exporter CSV
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="relative">
                        <Search className="absolute left-4 top-3.5 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="Rechercher..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                        />
                    </div>

                    <select
                        value={filterSeverite}
                        onChange={(e) => setFilterSeverite(e.target.value)}
                        className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent font-medium"
                    >
                        <option value="Tous">Toutes les sévérités</option>
                        <option value="Critique">Critique</option>
                        <option value="Élevée">Élevée</option>
                        <option value="Moyenne">Moyenne</option>
                        <option value="Faible">Faible</option>
                    </select>

                    <select
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent font-medium"
                    >
                        <option value="Tous">Tous les types</option>
                        <option value="Température élevée">Température élevée</option>
                        <option value="Température basse">Température basse</option>
                        <option value="Humidité élevée">Humidité élevée</option>
                        <option value="Humidité basse">Humidité basse</option>
                        <option value="Batterie faible">Batterie faible</option>
                        <option value="Capteur hors ligne">Capteur hors ligne</option>
                    </select>

                    <div className="flex gap-2">
                        <input
                            type="date"
                            value={dateDebut}
                            onChange={(e) => setDateDebut(e.target.value)}
                            className="flex-1 px-3 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                        />
                    </div>
                </div>

                <div className="mb-4 flex items-center justify-between">
                    <p className="text-sm text-gray-600 font-medium">
                        📊 {filteredHistorique.length} alerte(s) trouvée(s)
                    </p>
                    {(searchTerm || filterSeverite !== 'Tous' || filterType !== 'Tous' || dateDebut || dateFin) && (
                        <button
                            onClick={() => {
                                setSearchTerm('');
                                setFilterSeverite('Tous');
                                setFilterType('Tous');
                                setDateDebut('');
                                setDateFin('');
                            }}
                            className="text-sm text-emerald-600 hover:text-emerald-700 flex items-center gap-1 font-semibold hover:bg-emerald-50 px-3 py-2 rounded-lg transition-all"
                        >
                            <X size={16} /> Réinitialiser
                        </button>
                    )}
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white">
                            <tr>
                                <th className="px-4 py-4 text-left text-sm font-bold rounded-tl-xl">Date & Heure</th>
                                <th className="px-4 py-4 text-left text-sm font-bold">Capteur ID</th>
                                <th className="px-4 py-4 text-left text-sm font-bold">Type</th>
                                <th className="px-4 py-4 text-left text-sm font-bold">Sévérité</th>
                                <th className="px-4 py-4 text-left text-sm font-bold">Valeur/Seuil</th>
                                <th className="px-4 py-4 text-left text-sm font-bold">Statut</th>
                                <th className="px-4 py-4 text-left text-sm font-bold rounded-tr-xl">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {filteredHistorique.map(alerte => (
                                <tr key={alerte.id} className="hover:bg-gradient-to-r hover:from-emerald-50 hover:to-teal-50 transition-all">
                                    <td className="px-4 py-4 text-sm text-gray-700">
                                        <div className="font-semibold">{new Date(alerte.date).toLocaleDateString('fr-DZ')}</div>
                                        <div className="text-xs text-gray-500">{new Date(alerte.date).toLocaleTimeString('fr-DZ')}</div>
                                    </td>
                                    <td className="px-4 py-4 text-sm font-medium text-gray-800">{alerte.capteur_id}</td>
                                    <td className="px-4 py-4 text-sm text-gray-700">{alerte.type}</td>
                                    <td className="px-4 py-4 text-sm">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${alerte.severite === 'Critique' ? 'bg-red-100 text-red-700' :
                                            alerte.severite === 'Élevée' ? 'bg-orange-100 text-orange-700' :
                                                alerte.severite === 'Moyenne' ? 'bg-yellow-100 text-yellow-700' :
                                                    'bg-blue-100 text-blue-700'
                                            }`}>
                                            {alerte.severite}
                                        </span>
                                    </td>
                                    <td className="px-4 py-4 text-sm font-bold text-rose-600">
                                        {alerte.valeur} / {alerte.seuil}
                                    </td>
                                    <td className="px-4 py-4 text-sm">
                                        <div className={`px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 ${alerte.resolu
                                            ? 'bg-emerald-100 text-emerald-700'
                                            : 'bg-rose-100 text-rose-700'
                                            }`}>
                                            {alerte.resolu ? <CheckCircle size={12} /> : <AlertTriangle size={12} />}
                                            {alerte.resolu ? 'Résolu' : 'En cours'}
                                        </div>
                                        {alerte.resolu && alerte.resolution_date && (
                                            <div className="text-xs text-gray-500 mt-1">
                                                {new Date(alerte.resolution_date).toLocaleString('fr-DZ')}
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-4 py-4 text-sm">
                                        <button
                                            onClick={() => {
                                                setSelectedAlerte(alerte);
                                                setModalType('view');
                                                setShowModal(true);
                                            }}
                                            className="text-emerald-600 hover:text-emerald-700 font-semibold hover:bg-emerald-50 px-3 py-1 rounded-lg transition-all"
                                        >
                                            Voir
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );

    const renderAdministration = () => (
        <div className="space-y-6">
            <div className="bg-gradient-to-br from-indigo-500 via-purple-600 to-pink-600 rounded-2xl p-8 text-white shadow-2xl">
                <div className="flex items-center gap-4">
                    <div className="bg-white/20 backdrop-blur-sm p-4 rounded-xl">
                        <Settings size={40} />
                    </div>
                    <div>
                        <h2 className="text-3xl font-bold">Administration Système</h2>
                        <p className="text-purple-100 text-lg mt-1">Gestion centralisée des entreprises, capteurs et aliments</p>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex gap-2 mb-6 border-b-2 border-gray-200">
                    <button
                        onClick={() => setAdminTab('entreprises')}
                        className={`px-6 py-3 font-bold transition-all ${adminTab === 'entreprises'
                            ? 'text-emerald-600 border-b-4 border-emerald-600'
                            : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        <Building2 className="inline mr-2" size={20} />
                        Entreprises
                    </button>
                    <button
                        onClick={() => setAdminTab('capteurs')}
                        className={`px-6 py-3 font-bold transition-all ${adminTab === 'capteurs'
                            ? 'text-purple-600 border-b-4 border-purple-600'
                            : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        <Cpu className="inline mr-2" size={20} />
                        Capteurs
                    </button>
                    <button
                        onClick={() => setAdminTab('aliments')}
                        className={`px-6 py-3 font-bold transition-all ${adminTab === 'aliments'
                            ? 'text-orange-600 border-b-4 border-orange-600'
                            : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        <Package className="inline mr-2" size={20} />
                        Aliments
                    </button>
                    <button
                        onClick={() => setAdminTab('statistiques')}
                        className={`px-6 py-3 font-bold transition-all ${adminTab === 'statistiques'
                            ? 'text-blue-600 border-b-4 border-blue-600'
                            : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        <Activity className="inline mr-2" size={20} />
                        Statistiques
                    </button>
                </div>

                {adminTab === 'entreprises' && (
                    <div>
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-2xl font-bold text-gray-800">Gestion des Entreprises</h3>
                            <button
                                onClick={() => {
                                    setFormData({ nom: '', wilaya: '', adresse: '', telephone: '', email: '', responsable: '' });
                                    setModalType('addEntreprise');
                                    setShowModal(true);
                                }}
                                className="px-5 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl hover:from-emerald-600 hover:to-teal-700 flex items-center gap-2 shadow-lg font-semibold"
                            >
                                <Plus size={20} /> Ajouter une entreprise
                            </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {entreprises.map(ent => (
                                <div key={ent.id} className="bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200 rounded-xl p-5 hover:shadow-lg transition-all">
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2">
                                                <div className="bg-gradient-to-br from-blue-500 to-cyan-600 p-2 rounded-lg">
                                                    <Building2 className="text-white" size={20} />
                                                </div>
                                                <h4 className="font-bold text-gray-800 text-lg">{ent.nom}</h4>
                                            </div>
                                            <div className="ml-10 space-y-1 text-sm">
                                                <p className="text-gray-600"><span className="font-semibold">Wilaya:</span> {ent.wilaya}</p>
                                                <p className="text-gray-600"><span className="font-semibold">Capteurs:</span> {ent.capteurs?.length || 0}</p>
                                                <p className="text-gray-600"><span className="font-semibold">Email:</span> {ent.email}</p>
                                                <p className="text-gray-600"><span className="font-semibold">Tél:</span> {ent.telephone}</p>
                                            </div>
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            <button
                                                onClick={() => modifierEntreprise(ent)}
                                                className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-all"
                                                title="Modifier"
                                            >
                                                <Edit2 size={18} />
                                            </button>
                                            <button
                                                onClick={() => supprimerEntreprise(ent.id)}
                                                className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-all"
                                                title="Supprimer"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setSelectedEntreprise(ent);
                                                    setPage('details');
                                                }}
                                                className="p-2 text-emerald-600 hover:bg-emerald-100 rounded-lg transition-all"
                                                title="Voir détails"
                                            >
                                                <Activity size={18} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {adminTab === 'capteurs' && (
                    <div>
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-2xl font-bold text-gray-800">Gestion des Capteurs</h3>
                            <button
                                onClick={() => {
                                    setFormData({ entreprise_id: '', nom: '', zone: '', aliment_id: '' });
                                    setModalType('addCapteur');
                                    setShowModal(true);
                                }}
                                className="px-5 py-3 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-xl hover:from-purple-600 hover:to-pink-700 flex items-center gap-2 shadow-lg font-semibold"
                            >
                                <Plus size={20} /> Ajouter un capteur
                            </button>
                        </div>
                        <div className="space-y-4">
                            {entreprises.map(ent => (
                                <div key={ent.id} className="bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl p-5">
                                    <h4 className="font-bold text-gray-800 text-lg mb-4 flex items-center gap-2">
                                        <Building2 className="text-purple-600" size={20} />
                                        {ent.nom} - {ent.capteurs?.length || 0} capteur(s)
                                    </h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                        {(ent.capteurs || []).map(cap => {
                                            const alimentInfo = getAlimentInfo(cap);
                                            return (
                                                <div key={cap.id} className="bg-white border-2 border-gray-200 rounded-lg p-4 hover:shadow-md transition-all">
                                                    <div className="flex items-start justify-between mb-3">
                                                        <div className="flex-1">
                                                            <p className="font-bold text-gray-800">{cap.nom}</p>
                                                            <p className="text-xs text-gray-500 mt-1">{cap.zone}</p>
                                                        </div>
                                                        <div className="flex gap-1">
                                                            <button
                                                                onClick={() => modifierCapteur(ent.id, cap)}
                                                                className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"
                                                                title="Modifier"
                                                            >
                                                                <Edit2 size={14} />
                                                            </button>
                                                            <button
                                                                onClick={() => supprimerCapteur(cap.id)}
                                                                className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                                                                title="Supprimer"
                                                            >
                                                                <Trash2 size={14} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                    <div className="space-y-2 text-sm">
                                                        <div className="bg-blue-50 p-2 rounded">
                                                            <p className="text-gray-600 text-xs">Aliment</p>
                                                            <p className="font-semibold text-gray-800">{alimentInfo.icon} {alimentInfo.nom}</p>
                                                        </div>
                                                        <div className="grid grid-cols-2 gap-2">
                                                            <div className="bg-orange-50 p-2 rounded">
                                                                <p className="text-gray-600 text-xs">Temp</p>
                                                                <p className="font-semibold text-gray-800 text-xs">{cap.seuil_temp_min}°-{cap.seuil_temp_max}°C</p>
                                                            </div>
                                                            <div className="bg-cyan-50 p-2 rounded">
                                                                <p className="text-gray-600 text-xs">Hum</p>
                                                                <p className="font-semibold text-gray-800 text-xs">{cap.seuil_hum_min}-{cap.seuil_hum_max}%</p>
                                                            </div>
                                                        </div>
                                                        <div className={`px-2 py-1 rounded text-center text-xs font-semibold ${cap.actif ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-600'}`}>
                                                            {cap.actif ? '● Actif' : '○ Inactif'}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {adminTab === 'aliments' && (
                    <div>
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-2xl font-bold text-gray-800">Gestion des Aliments</h3>
                            <button
                                onClick={() => {
                                    setFormData({ nom: '', seuil_temp_min: '', seuil_temp_max: '', seuil_hum_min: '', seuil_hum_max: '' });
                                    setModalType('addAliment');
                                    setShowModal(true);
                                }}
                                className="px-5 py-3 bg-gradient-to-r from-orange-500 to-amber-600 text-white rounded-xl hover:from-orange-600 hover:to-amber-700 flex items-center gap-2 shadow-lg font-semibold"
                            >
                                <Plus size={20} /> Ajouter un aliment
                            </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {aliments.map(aliment => (
                                <div key={aliment.id} className="bg-gradient-to-br from-orange-50 to-amber-50 border-2 border-orange-200 rounded-xl p-5 hover:shadow-lg transition-all">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className={`${aliment.color} p-3 rounded-xl`}>
                                                <span className="text-white text-2xl">{aliment.icon}</span>
                                            </div>
                                            <h4 className="font-bold text-gray-800 text-lg">{aliment.nom}</h4>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => modifierAliment(aliment)}
                                                className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-all"
                                                title="Modifier"
                                            >
                                                <Edit2 size={16} />
                                            </button>
                                            <button
                                                onClick={() => supprimerAliment(aliment.id)}
                                                className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-all"
                                                title="Supprimer"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        <div className="bg-white p-3 rounded-lg">
                                            <p className="text-xs text-gray-600 mb-1">Seuils de Température</p>
                                            <div className="flex items-center gap-2">
                                                <Thermometer className="text-blue-600" size={18} />
                                                <p className="font-bold text-gray-800">{aliment.seuil_temp_min}°C - {aliment.seuil_temp_max}°C</p>
                                            </div>
                                        </div>
                                        <div className="bg-white p-3 rounded-lg">
                                            <p className="text-xs text-gray-600 mb-1">Seuils d'Humidité</p>
                                            <div className="flex items-center gap-2">
                                                <Droplets className="text-cyan-600" size={18} />
                                                <p className="font-bold text-gray-800">{aliment.seuil_hum_min}% - {aliment.seuil_hum_max}%</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {adminTab === 'statistiques' && (
                    <div>
                        <h3 className="text-2xl font-bold text-gray-800 mb-6">Statistiques Système</h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                            <div className="p-6 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl text-white shadow-lg">
                                <p className="text-blue-100 text-sm mb-1">Total Entreprises</p>
                                <p className="text-4xl font-bold">{entreprises.length}</p>
                            </div>
                            <div className="p-6 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl text-white shadow-lg">
                                <p className="text-green-100 text-sm mb-1">Total Capteurs</p>
                                <p className="text-4xl font-bold">
                                    {entreprises.reduce((sum, e) => sum + (e.capteurs?.length || 0), 0)}
                                </p>
                            </div>
                            <div className="p-6 bg-gradient-to-br from-red-500 to-rose-600 rounded-xl text-white shadow-lg">
                                <p className="text-red-100 text-sm mb-1">Alertes 24h</p>
                                <p className="text-4xl font-bold">
                                    {historiqueAlertes.filter(a => (new Date() - new Date(a.date)) < 86400000).length}
                                </p>
                            </div>
                            <div className="p-6 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl text-white shadow-lg">
                                <p className="text-purple-100 text-sm mb-1">Taux résolution</p>
                                <p className="text-4xl font-bold">
                                    {historiqueAlertes.length > 0 ? ((historiqueAlertes.filter(a => a.resolu).length / historiqueAlertes.length) * 100).toFixed(0) : 0}%
                                </p>
                            </div>
                        </div>

                        <div className="bg-gradient-to-br from-gray-50 to-slate-50 p-6 rounded-xl border-2 border-gray-200">
                            <h4 className="text-xl font-bold text-gray-800 mb-4">Configuration des Seuils par Aliment</h4>
                            <div className="space-y-3">
                                {aliments.map(item => (
                                    <div key={item.id} className="flex justify-between items-center p-4 bg-white rounded-xl shadow-sm hover:shadow-md transition-all">
                                        <div className="flex items-center gap-3">
                                            <span className="text-2xl">{item.icon}</span>
                                            <span className="font-bold text-gray-800">{item.nom}</span>
                                        </div>
                                        <div className="text-sm flex items-center gap-4">
                                            <div className="flex items-center gap-2">
                                                <Thermometer className="text-blue-600" size={16} />
                                                <span className="font-bold text-blue-600">{item.seuil_temp_min}°C - {item.seuil_temp_max}°C</span>
                                            </div>
                                            <span className="text-gray-400">|</span>
                                            <div className="flex items-center gap-2">
                                                <Droplets className="text-cyan-600" size={16} />
                                                <span className="font-bold text-cyan-600">{item.seuil_hum_min}% - {item.seuil_hum_max}%</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );

    const renderModal = () => {
        if (!showModal) return null;

        return (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                    <div className="p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-2xl font-bold text-gray-800">
                                {modalType === 'resolve' ? '✓ Résoudre l\'alerte' :
                                    modalType === 'view' ? '📄 Détails de l\'alerte' :
                                        modalType === 'addEntreprise' ? '🏢 Ajouter une entreprise' :
                                            modalType === 'editEntreprise' ? '✏️ Modifier une entreprise' :
                                                modalType === 'addCapteur' ? '📡 Ajouter un capteur' :
                                                    modalType === 'editCapteur' ? '✏️ Modifier un capteur' :
                                                        modalType === 'addAliment' ? '🍱 Ajouter un aliment' :
                                                            '✏️ Modifier un aliment'}
                            </h3>
                            <button
                                onClick={() => {
                                    setShowModal(false);
                                    setSelectedAlerte(null);
                                    setFormData({});
                                }}
                                className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-lg transition-all"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        {modalType === 'resolve' && selectedAlerte && (
                            <div className="space-y-4">
                                <div className="p-4 bg-gradient-to-br from-rose-50 to-red-50 rounded-xl border-2 border-rose-200">
                                    <p className="text-sm text-gray-600 mb-1">Alerte</p>
                                    <p className="font-bold text-lg text-gray-800">{selectedAlerte.type}</p>
                                    <p className="text-sm text-gray-600 mt-1">Capteur ID: {selectedAlerte.capteur_id}</p>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">
                                        Action prise *
                                    </label>
                                    <textarea
                                        value={formData.action || ''}
                                        onChange={(e) => setFormData({ ...formData, action: e.target.value })}
                                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                                        rows="3"
                                        placeholder="Ex: Remplacement du capteur défectueux, Ajustement de la température..."
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">
                                        Commentaire
                                    </label>
                                    <textarea
                                        value={formData.commentaire || ''}
                                        onChange={(e) => setFormData({ ...formData, commentaire: e.target.value })}
                                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                                        rows="2"
                                        placeholder="Commentaire additionnel..."
                                    />
                                </div>

                                <div className="flex gap-3 pt-4">
                                    <button
                                        onClick={() => resoudreAlerte(selectedAlerte.id, formData.action, formData.commentaire)}
                                        className="flex-1 px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl hover:from-emerald-600 hover:to-teal-700 font-semibold shadow-lg"
                                    >
                                        ✓ Marquer comme résolu
                                    </button>
                                    <button
                                        onClick={() => setShowModal(false)}
                                        className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 font-semibold"
                                    >
                                        Annuler
                                    </button>
                                </div>
                            </div>
                        )}

                        {modalType === 'view' && selectedAlerte && (
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-blue-50 p-4 rounded-xl">
                                        <p className="text-xs text-gray-600 mb-1">Capteur ID</p>
                                        <p className="font-bold text-gray-800">{selectedAlerte.capteur_id}</p>
                                    </div>
                                    <div className="bg-purple-50 p-4 rounded-xl">
                                        <p className="text-xs text-gray-600 mb-1">Type</p>
                                        <p className="font-bold text-gray-800">{selectedAlerte.type}</p>
                                    </div>
                                    <div className="bg-rose-50 p-4 rounded-xl">
                                        <p className="text-xs text-gray-600 mb-1">Sévérité</p>
                                        <p className="font-bold text-gray-800">{selectedAlerte.severite}</p>
                                    </div>
                                    <div className="bg-amber-50 p-4 rounded-xl">
                                        <p className="text-xs text-gray-600 mb-1">Valeur / Seuil</p>
                                        <p className="font-bold text-gray-800">{selectedAlerte.valeur} / {selectedAlerte.seuil}</p>
                                    </div>
                                </div>

                                <div className="bg-gray-50 p-4 rounded-xl">
                                    <p className="text-xs text-gray-600 mb-1">Date de déclenchement</p>
                                    <p className="font-bold text-gray-800">{new Date(selectedAlerte.date).toLocaleString('fr-DZ')}</p>
                                </div>

                                {selectedAlerte.action_prise && (
                                    <div className="bg-emerald-50 p-4 rounded-xl">
                                        <p className="text-xs text-gray-600 mb-1">Action prise</p>
                                        <p className="font-bold text-gray-800">{selectedAlerte.action_prise}</p>
                                    </div>
                                )}

                                {selectedAlerte.commentaire && (
                                    <div className="bg-blue-50 p-4 rounded-xl">
                                        <p className="text-xs text-gray-600 mb-1">Commentaire</p>
                                        <p className="text-gray-800">{selectedAlerte.commentaire}</p>
                                    </div>
                                )}

                                {selectedAlerte.resolu && (
                                    <div className="p-4 bg-green-50 rounded-xl border-2 border-green-200">
                                        <p className="text-sm text-gray-600 mb-1">Statut</p>
                                        <p className="font-bold text-green-700 flex items-center gap-2">
                                            <CheckCircle size={20} /> Alerte résolue
                                        </p>
                                        {selectedAlerte.resolution_date && (
                                            <p className="text-sm text-gray-600 mt-1">
                                                Résolu le: {new Date(selectedAlerte.resolution_date).toLocaleString('fr-DZ')}
                                            </p>
                                        )}
                                    </div>
                                )}

                                <button
                                    onClick={() => setShowModal(false)}
                                    className="w-full px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 font-semibold"
                                >
                                    Fermer
                                </button>
                            </div>
                        )}

                        {(modalType === 'addEntreprise' || modalType === 'editEntreprise') && (
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Nom de l'entreprise *</label>
                                    <input
                                        type="text"
                                        value={formData.nom || ''}
                                        onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                        placeholder="Ex: POS Alger Centre"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Wilaya *</label>
                                        <input
                                            type="text"
                                            value={formData.wilaya || ''}
                                            onChange={(e) => setFormData({ ...formData, wilaya: e.target.value })}
                                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                            placeholder="Ex: Alger"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Téléphone *</label>
                                        <input
                                            type="text"
                                            value={formData.telephone || ''}
                                            onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                            placeholder="Ex: 0555123456"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Adresse *</label>
                                    <input
                                        type="text"
                                        value={formData.adresse || ''}
                                        onChange={(e) => setFormData({ ...formData, adresse: e.target.value })}
                                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                        placeholder="Ex: 15 Rue Didouche Mourad"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Email *</label>
                                    <input
                                        type="email"
                                        value={formData.email || ''}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                        placeholder="Ex: contact@pos.dz"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Responsable *</label>
                                    <input
                                        type="text"
                                        value={formData.responsable || ''}
                                        onChange={(e) => setFormData({ ...formData, responsable: e.target.value })}
                                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                        placeholder="Ex: Ahmed Benali"
                                    />
                                </div>
                                <div className="flex gap-3 pt-4">
                                    <button
                                        onClick={modalType === 'addEntreprise' ? ajouterEntreprise : sauvegarderEntreprise}
                                        className="flex-1 px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl hover:from-emerald-600 hover:to-teal-700 font-semibold shadow-lg"
                                    >
                                        <Save className="inline mr-2" size={20} />
                                        {modalType === 'addEntreprise' ? 'Ajouter' : 'Sauvegarder'}
                                    </button>
                                    <button
                                        onClick={() => setShowModal(false)}
                                        className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 font-semibold"
                                    >
                                        Annuler
                                    </button>
                                </div>
                            </div>
                        )}

                        {(modalType === 'addCapteur' || modalType === 'editCapteur') && (
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Entreprise *</label>
                                    <select
                                        value={formData.entreprise_id || ''}
                                        onChange={(e) => setFormData({ ...formData, entreprise_id: e.target.value })}
                                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                                        disabled={modalType === 'editCapteur'}
                                    >
                                        <option value="">Sélectionner une entreprise</option>
                                        {entreprises.map(ent => (
                                            <option key={ent.id} value={ent.id}>{ent.nom}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Nom du capteur *</label>
                                        <input
                                            type="text"
                                            value={formData.nom || ''}
                                            onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                                            placeholder="Ex: Capteur 1"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Zone *</label>
                                        <input
                                            type="text"
                                            value={formData.zone || ''}
                                            onChange={(e) => setFormData({ ...formData, zone: e.target.value })}
                                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                                            placeholder="Ex: Chambre Froide A"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Aliment surveillé *</label>
                                    <select
                                        value={formData.aliment_id || ''}
                                        onChange={(e) => setFormData({ ...formData, aliment_id: e.target.value })}
                                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    >
                                        <option value="">Sélectionner un aliment</option>
                                        {aliments.map(aliment => (
                                            <option key={aliment.id} value={aliment.id}>{aliment.nom}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="flex gap-3 pt-4">
                                    <button
                                        onClick={modalType === 'addCapteur' ? ajouterCapteur : sauvegarderCapteur}
                                        className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-xl hover:from-purple-600 hover:to-pink-700 font-semibold shadow-lg"
                                    >
                                        <Save className="inline mr-2" size={20} />
                                        {modalType === 'addCapteur' ? 'Ajouter' : 'Sauvegarder'}
                                    </button>
                                    <button
                                        onClick={() => setShowModal(false)}
                                        className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 font-semibold"
                                    >
                                        Annuler
                                    </button>
                                </div>
                            </div>
                        )}

                        {(modalType === 'addAliment' || modalType === 'editAliment') && (
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Nom de l'aliment *</label>
                                    <input
                                        type="text"
                                        value={formData.nom || ''}
                                        onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                                        placeholder="Ex: Légumes frais"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Température Min (°C) *</label>
                                        <input
                                            type="number"
                                            value={formData.seuil_temp_min || ''}
                                            onChange={(e) => setFormData({ ...formData, seuil_temp_min: e.target.value })}
                                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                                            placeholder="Ex: 2"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Température Max (°C) *</label>
                                        <input
                                            type="number"
                                            value={formData.seuil_temp_max || ''}
                                            onChange={(e) => setFormData({ ...formData, seuil_temp_max: e.target.value })}
                                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                                            placeholder="Ex: 8"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Humidité Min (%) *</label>
                                        <input
                                            type="number"
                                            value={formData.seuil_hum_min || ''}
                                            onChange={(e) => setFormData({ ...formData, seuil_hum_min: e.target.value })}
                                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                                            placeholder="Ex: 40"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Humidité Max (%) *</label>
                                        <input
                                            type="number"
                                            value={formData.seuil_hum_max || ''}
                                            onChange={(e) => setFormData({ ...formData, seuil_hum_max: e.target.value })}
                                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                                            placeholder="Ex: 70"
                                        />
                                    </div>
                                </div>
                                <div className="flex gap-3 pt-4">
                                    <button
                                        onClick={modalType === 'addAliment' ? ajouterAliment : sauvegarderAliment}
                                        className="flex-1 px-6 py-3 bg-gradient-to-r from-orange-500 to-amber-600 text-white rounded-xl hover:from-orange-600 hover:to-amber-700 font-semibold shadow-lg"
                                    >
                                        <Save className="inline mr-2" size={20} />
                                        {modalType === 'addAliment' ? 'Ajouter' : 'Sauvegarder'}
                                    </button>
                                    <button
                                        onClick={() => setShowModal(false)}
                                        className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 font-semibold"
                                    >
                                        Annuler
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-gray-50 via-blue-50 to-cyan-50'}`}>
            <nav className={`shadow-xl border-b-4 border-emerald-500 sticky top-0 z-50 transition-colors duration-300 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
                <div className="max-w-7xl mx-auto px-4">
                    <div className="flex items-center justify-between h-20">
                        <div className="flex items-center gap-3">
                            <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-3 rounded-xl shadow-lg">
                                <Database className="text-white" size={32} />
                            </div>
                            <div>
                                <span className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                                    SensorTrack DZ
                                </span>
                                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Système de surveillance alimentaire</p>
                            </div>
                        </div>
                        <div className="flex gap-2 items-center">
                            <button
                                onClick={() => setDarkMode(!darkMode)}
                                className={`p-3 rounded-xl transition-all ${darkMode
                                    ? 'bg-gray-700 text-yellow-400 hover:bg-gray-600'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                                title={darkMode ? 'Mode Clair' : 'Mode Sombre'}
                            >
                                {darkMode ? <Sun size={20} /> : <Moon size={20} />}
                            </button>
                            <button
                                onClick={() => setPage('dashboard')}
                                className={`px-5 py-3 rounded-xl flex items-center gap-2 font-semibold transition-all ${page === 'dashboard'
                                    ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg'
                                    : darkMode
                                        ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                <Home size={20} /> Dashboard
                            </button>
                            <button
                                onClick={() => setPage('alertes')}
                                className={`px-5 py-3 rounded-xl flex items-center gap-2 font-semibold transition-all relative ${page === 'alertes'
                                    ? 'bg-gradient-to-r from-rose-500 to-red-600 text-white shadow-lg'
                                    : darkMode
                                        ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                <Bell size={20} /> Alertes
                                {alertesActives.length > 0 && (
                                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-bold shadow-lg animate-pulse">
                                        {alertesActives.length}
                                    </span>
                                )}
                            </button>
                            <button
                                onClick={() => setPage('historique')}
                                className={`px-5 py-3 rounded-xl flex items-center gap-2 font-semibold transition-all ${page === 'historique'
                                    ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-lg'
                                    : darkMode
                                        ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                <History size={20} /> Historique
                            </button>
                            <button
                                onClick={() => setPage('admin')}
                                className={`px-5 py-3 rounded-xl flex items-center gap-2 font-semibold transition-all ${page === 'admin'
                                    ? 'bg-gradient-to-r from-purple-500 to-pink-600 text-white shadow-lg'
                                    : darkMode
                                        ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                <Settings size={20} /> Admin
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-4 py-8">
                {page === 'dashboard' && renderDashboard()}
                {page === 'details' && renderDetails()}
                {page === 'alertes' && renderAlertes()}
                {page === 'historique' && renderHistorique()}
                {page === 'admin' && renderAdministration()}
            </main>

            {renderModal()}

            <footer className={`border-t-2 border-emerald-500 mt-12 transition-colors duration-300 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
                <div className="max-w-7xl mx-auto px-4 py-6">
                    <div className="flex items-center justify-between">
                        <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                            © 2024 SensorTrack DZ - Système distribué de surveillance alimentaire
                        </p>
                        <div className={`flex items-center gap-4 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                            <span className="flex items-center gap-1">
                                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                                Backend connecté
                            </span>
                            <span>|</span>
                            <span>{entreprises.length} entreprises</span>
                            <span>|</span>
                            <span>{entreprises.reduce((sum, e) => sum + (e.capteurs?.length || 0), 0)} capteurs</span>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default App;