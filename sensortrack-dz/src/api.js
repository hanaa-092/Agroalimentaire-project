const API_URL = "http://localhost:8000/api";

export const api = {
  // Entreprises
  getEntreprises: async () => {
    const res = await fetch(`${API_URL}/entreprises`);
    return res.json();
  },
  createEntreprise: async (data) => {
    const res = await fetch(`${API_URL}/entreprises`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },
  updateEntreprise: async (id, data) => {
    const res = await fetch(`${API_URL}/entreprises/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },
  deleteEntreprise: async (id) => {
    await fetch(`${API_URL}/entreprises/${id}`, { method: "DELETE" });
  },

  // Capteurs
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
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },
  updateCapteur: async (id, data) => {
    const res = await fetch(`${API_URL}/capteurs/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },
  deleteCapteur: async (id) => {
    await fetch(`${API_URL}/capteurs/${id}`, { method: "DELETE" });
  },

  // Mesures
  createMesure: async (data) => {
    const res = await fetch(`${API_URL}/mesures`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },
  getMesures: async (capteurId, limit = 50) => {
    const res = await fetch(`${API_URL}/mesures/${capteurId}?limit=${limit}`);
    return res.json();
  },

  // Alertes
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
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  // Aliments
  getAliments: async () => {
    const res = await fetch(`${API_URL}/aliments`);
    return res.json();
  },
  createAliment: async (data) => {
    const res = await fetch(`${API_URL}/aliments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },
  updateAliment: async (id, data) => {
    const res = await fetch(`${API_URL}/aliments/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },
  deleteAliment: async (id) => {
    await fetch(`${API_URL}/aliments/${id}`, { method: "DELETE" });
  },

  // Statistiques
  getStatistiques: async () => {
    const res = await fetch(`${API_URL}/statistiques/dashboard`);
    return res.json();
  },
};
