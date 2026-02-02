import { useEffect, useState } from 'react';
import { supabase } from '../services/supabaseClient';
import { apiService } from '../services/apiService';
import Navbar from '../components/navbar';
import ProductCard from '../components/productCard';

export default function Dashboard() {
  const [profile, setProfile] = useState(null);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTip, setSelectedTip] = useState("");
  const [goodIngredients, setGoodIngredients] = useState([]);
  const [badIngredients, setBadIngredients] = useState([]);
  const [loadingIngredients, setLoadingIngredients] = useState(false);
  const tipoviKoze = ["Masna", "Suva", "Kombinovana", "Normalna"];

  useEffect(() => {
    getProfile();
  }, []);

  async function getProfile() {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        let { data } = await supabase
          .from('users')
          .select('imeiprezime, username, email')
          .eq('id', user.id)
          .single();

        if (data) {
          setProfile(data);
        }
        const historyData = await apiService.getRecentlyViewed(user.id);
        setRecentlyViewed(historyData);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }
  const handleClear = async () => {
    if (window.confirm("Da li želite da obrišete nedavno pogledane proizvode?")) {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          await apiService.clearRecentlyViewed(user.id);
          setRecentlyViewed([]);
        }
      } catch (error) {
        console.log(error);
      }
    }
  };
  const handleTipChange = async (tip) => {
    setSelectedTip(tip);
    if (!tip) return;

    setLoadingIngredients(true);
    try {
      const [good, bad] = await Promise.all([
        apiService.getGoodIngredients(tip),
        apiService.getBadIngredients(tip)
      ]);
      setGoodIngredients(good);
      setBadIngredients(bad);
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingIngredients(false);
    }
  };

  if (loading) return <div className="page-center">Učitavanje...</div>;

  return (
    <div>
      <Navbar />
      <div style={{ padding: '40px', maxWidth: '800px', margin: '0 auto' }}>
        
        <div style={dashboardCard}>
          <h1>{profile?.imeiprezime}</h1>
          <p style={{ color: '#666' }}>@{profile?.username} | {profile?.email}</p>
          <hr style={{ margin: '20px 0', border: '0.5px solid #eee' }} />
          
          <div style={{ marginTop: '15px' }}>
            <p style={{ fontSize: '14px', marginBottom: '8px', color: '#444', fontWeight: '500' }}>
              Proveri koji sastojci ti odgovaraju:
            </p>
            <select 
              value={selectedTip} 
              onChange={(e) => handleTipChange(e.target.value)}
              style={selectStyle}
            >
              <option value="">Odaberi tip kože</option>
              {tipoviKoze.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>
        {selectedTip && (
          <div style={{ marginTop: '30px' }}>
            {loadingIngredients ? (
              <p style={{ textAlign: 'center', color: '#666' }}>Analiziranje sastojaka</p>
            ) : (
              <div style={ingredientGrid}>
                <div style={ingredientCard}>
                  <h4 style={{ color: '#27ae60', marginBottom: '10px' }}>Dobro za tebe</h4>
                  <div style={badgeContainer}>
                    {goodIngredients.length > 0 ? (
                      goodIngredients.map((s, i) => (
                        <span key={i} style={goodBadge}>{s.naziv}</span>
                      ))
                    ) : (
                      <p style={emptyNote}>Nema podataka</p>
                    )}
                  </div>
                </div>

                <div style={ingredientCard}>
                  <h4 style={{ color: '#e74c3c', marginBottom: '10px' }}>Izbegavaj</h4>
                  <div style={badgeContainer}>
                    {badIngredients.length > 0 ? (
                      badIngredients.map((s, i) => (
                        <span key={i} style={badBadge}>{s.naziv}</span>
                      ))
                    ) : (
                      <p style={emptyNote}>Nema podataka</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        <div style={historySection}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ ...sectionTitle, marginBottom: 0 }}>Nedavno pogledano</h3>
            {recentlyViewed.length > 0 && (
              <button onClick={handleClear} style={clearBtnStyle}>Obriši istoriju</button>
            )}
          </div>
          
          <div style={gridStyle}>
            {recentlyViewed.length > 0 ? (
              recentlyViewed.map((proizvod, index) => (
                <ProductCard key={`${proizvod.id}-${index}`} proizvod={proizvod} />
              ))
            ) : (
              <p style={{ color: '#999', fontSize: '14px' }}>Nemate nedavno pregledanih proizvoda.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const dashboardCard = { background: 'white', padding: '30px', borderRadius: '15px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', textAlign: 'center' };
const emptyNote = { fontSize: '12px', color: '#ccc', fontStyle: 'italic' };
const historySection = { marginTop: '40px' };
const sectionTitle = { fontSize: '18px', fontWeight: '500', color: '#333' };
const gridStyle = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '20px' };
const clearBtnStyle = { background: 'none', border: 'none', color: '#ff4d4d', fontSize: '12px', cursor: 'pointer', textDecoration: 'underline' };
const selectStyle = {
  padding: '8px',
  borderRadius: '5px',
  border: '1px solid #ccc',
  width: '100%',
  maxWidth: '200px'
};

const ingredientGrid = {
  display: 'flex',
  gap: '20px',
  marginTop: '20px',
  marginBottom: '20px'
};

const ingredientCard = {
  flex: 1,
  padding: '15px',
  border: '1px solid #eee',
  borderRadius: '10px'
};

const badgeContainer = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '5px',
  marginTop: '10px'
};

const goodBadge = {
  background: '#dfd',
  color: '#060',
  padding: '3px 8px',
  borderRadius: '4px',
  fontSize: '12px'
};

const badBadge = {
  background: '#fdd',
  color: '#600',
  padding: '3px 8px',
  borderRadius: '4px',
  fontSize: '12px'
};
