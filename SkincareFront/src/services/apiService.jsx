const Api_url = "http://localhost:5102/api/SkincareApi";

export const apiService = {
  searchByName: async (term) => {
    try {
      const response = await fetch(`${Api_url}/search?searchRezultat=${term}`);
      if (!response.ok) throw new Error("Greška pri pretrazi po nazivu");
      return await response.json();
    } catch (error) {
      console.error(error);
      throw error;
    }
  },

  searchByIngredient: async (sastojak) => {
    try {
      const response = await fetch(`${Api_url}/searchPoSastojku?sastojak=${sastojak}`);
      if (!response.ok) 
        throw new Error("Greska kod pretrage po sastojku");
      return await response.json();
    } catch (error) {
      console.error(error);
      throw error;
    }
  },
  getProductById: async (id, userId) => {
    try {

      const response = await fetch(`${Api_url}/${id}?userId=${userId}`);
      if (!response.ok) {
        throw new Error(`Greška: ${response.status}`);
      }
      return await response.json();
    } catch(error){
      console.error(error);
      throw error;

    }
  },
  getRecommendations: async (tipKoze, stanjeKoze, alergija) => {
    try {
      const params = new URLSearchParams({
        tipKoze: tipKoze,
        stanjeKoze: stanjeKoze
      });

      if (alergija) {
        params.append('alergija', alergija);
      }

      const response = await fetch(`${Api_url}/preporukaProizvoda?${params.toString()}`);
      
      if (!response.ok) {
        throw new Error("Greska kod preporuka");
      }
      
      return await response.json();
    } catch (error) {
      console.log(error);
      throw error;
    }
  },

  getGoodIngredients: async (tipKoze) => {
    try {
      const response = await fetch(`${Api_url}/dobriSastojci?tipKoze=${tipKoze}`);
      if (!response.ok) throw new Error("Greska kod sastojaka");
      return await response.json();
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
   getBadIngredients: async (tipKoze) => {
    try {
      const response = await fetch(`${Api_url}/losiSastojci?tipKoze=${tipKoze}`);
      if (!response.ok) throw new Error("Greska kod losih sastojaka");
      return await response.json();
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  getRecentlyViewed: async (userId) => {
  try {
    const response = await fetch(`${Api_url}/nedavno-pogledano/${userId}`);
    if (!response.ok) throw new Error("Neuspešno učitavanje istorije.");
    return await response.json();
  } catch (error) {
    console.log(error);
    throw error;
  }
},
  clearRecentlyViewed: async (userId) => {
  try {
    const response = await fetch(`${Api_url}/ocisti-nedavno-pogledano/${userId}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error("Greska kod brisanja istorije.");
    return await response.json();
  } catch (error) {
    console.log(error);
    throw error;
  }
  },
  rateProduct: async (userId, proizvodId, ocena, username) => {
    try {
      const response = await fetch(`${Api_url}/oceni-proizvod/korisnik/${userId}/proizvod/${proizvodId}?username=${encodeURIComponent(username)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ocena)
      });
      if (!response.ok) throw new Error("Greška kod slanja ocene");
      return await response.text();
    } catch (error) {
      console.log(error);
      throw error;
    }
  },

  deleteRating: async (userId, proizvodId) => {
    try {
      const response = await fetch(`${Api_url}/ukloni-ocenu/korisnik/${userId}/proizvod/${proizvodId}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error("Greška kod brisanja ocene");
      return await response.text();
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  getProductRatings: async (proizvodId) => {
    try {
      const response = await fetch(`${Api_url}/ocene-proizvoda/${proizvodId}`);
      if (!response.ok) throw new Error("Greška kod dobijanja ocena");
      return await response.json();
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  getNearbyPharmacies: async (proizvodId, lat, lon) => {
    try {
      const response = await fetch(`http://localhost:5102/api/GeoSearch/apoteke/${proizvodId}?lat=${lat}&lon=${lon}`);
      if (!response.ok) {
        throw new Error("Greška kod apoteka u blizini");
      }
      return await response.json();
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  updateProductIngredients: async (id, noviSastojci) => {
    const response = await fetch(`${Api_url}/azuriraj-sastojke-proizvodu/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(noviSastojci)
    });
    if (!response.ok) throw new Error("Greška pri ažuriranju sastojaka");
    return await response.json();
  },
  deleteReview: async (userId, proizvodId) => {
        try {
            const response = await fetch(`${Api_url}/ukloni-ocenu/korisnik/${userId}/proizvod/${proizvodId}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                }
            });

            if (!response.ok) {
                throw new Error("Greška kod brisanja ocene");
            }

            return await response.text();
        } catch (error) {
            console.log(error);
            throw error;
        }
    },
    getUserChats: async (userId) => {
        try {
            const response = await fetch(`http://localhost:5102/api/chat/moje-poruke/${userId}`);
            if (!response.ok) throw new Error("Chats nisu ucitani");
            return await response.json();
        } catch (error) {
            console.log(error);
            return [];
        }
    },
    getTrendingProducts: async () => {
      try {
        const response = await fetch(`${Api_url}/trending`);
        if(!response.ok) throw new Error("Nije u redu trending")
          return await response.json();

      }
      catch(error){
        console.log(error);
        return [];
      }

    }
};
