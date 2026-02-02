import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/navbar';
import { apiService } from '../services/apiService';
import { supabase } from '../services/supabaseClient';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [data, setData] = useState(null);
  const [recenzije, setRecenzije] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState(null);
  const [username, setUsername] = useState("");
  const [userRating, setUserRating] = useState(0);
  const [apoteke, setApoteke] = useState([]);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [newIngredients, setNewIngredients] = useState("");

  useEffect(() => {
    const fetchEverything = async () => {
      try {
        const cachedSession = localStorage.getItem('supabase_session');
        let currentUserId = "gost";
        let currentUsername = "";

        if (cachedSession) {
          const session = JSON.parse(cachedSession);
          currentUserId = session.user.id;
          currentUsername = session.username;
          setUserId(currentUserId);
          setUsername(currentUsername);
        } else {

          const { data: { session } } = await supabase.auth.getSession();
          
          if (session?.user) {
            currentUserId = session.user.id;
            setUserId(currentUserId);
            
            const { data: profile } = await supabase
              .from('users')
              .select('username')
              .eq('id', session.user.id)
              .single();
            
            if (profile) {
              currentUsername = profile.username;
              setUsername(currentUsername);
              
              localStorage.setItem('supabase_session', JSON.stringify({
                user: session.user,
                username: currentUsername
              }));
            }
          }
        }

        const [res, ocene] = await Promise.all([
          apiService.getProductById(id, currentUserId),
          apiService.getProductRatings(id)
        ]);
        setData(res);
        setRecenzije(ocene);

        const mojaOcena = ocene.find(r => r.korisnikId === currentUserId);
        if (mojaOcena) {
            setUserRating(mojaOcena.ocena);
        } 
        else {
            setUserRating(0);
        }

      } catch (err) {
        console.error("Greška", err);
      } finally {
        setLoading(false);
      }
    };
    fetchEverything();
  }, [id]);

  useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        localStorage.removeItem('supabase_session');
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);
  
  const handleGeoSearch = () => {
    setGeoLoading(true);
    setGeoError("");

    if (!navigator.geolocation) {
      setGeoError("Lokacija nije podržana u pretrazivacu");
      setGeoLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const result = await apiService.getNearbyPharmacies(id, latitude, longitude);
          setApoteke(result);
          if (result.length === 0) setGeoError("Nema apoteka u krugu od 5km koje imaju ovaj proizvod");
          } catch (err) {
            console.error("DETALJNA GRESKA:", err);
            setGeoError(`Greška: ${err.message}`);

          } finally {
            setGeoLoading(false);
          }
      },
      () => {
        setGeoError("Morate dozvoliti pristup lokaciji");
        setGeoLoading(false);
      }
    );
  };

  const handleRate = async (novaOcena) => {
    if (!userId || userId === "gost") {
      alert("Morate biti ulogovani da biste ocenili proizvod.");
      return;
    }

    try {
      await apiService.rateProduct(userId, id, novaOcena, username);
      setUserRating(novaOcena);

      const osvezeneRecenzije = await apiService.getProductRatings(id);
      setRecenzije(osvezeneRecenzije);
    } catch (err) {
      alert("Greška kod ocene", err);
    }
  };

  const handleRemoveRate = async () => {
    try {
      await apiService.deleteRating(userId, id);
      setUserRating(0);
      const osvezeneRecenzije = await apiService.getProductRatings(id);
      setRecenzije(osvezeneRecenzije);
    } catch (err) {
      alert("Greška kod delete ocene.", err);
    }
  };
  const handleUpdateIngredients = async () => {
  const sastojciArray = newIngredients.split(',').map(s => s.trim()).filter(s => s !== "");
  
  if (sastojciArray.length === 0) {
    alert("Unesite barem jedan sastojak");
    return;
  }

  try {
    await apiService.updateProductIngredients(id, sastojciArray);
    setIsEditing(false);
    const res = await apiService.getProductById(id, userId || "gost");
    setData(res);
  } catch (err) {
    alert("Greška" + err.message);
  }
};

  if (loading) return <div style={msgStyle}>...</div>;
  if (!data) return <div style={msgStyle}>Proizvod nije pronađen.</div>;

  return (
    <div style={{ background: '#f8fafc', minHeight: '100vh', paddingBottom: '50px' }}>
      <Navbar />
      <div style={containerStyle}>

        <div style={mainCardStyle}>

          <div style={headerStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <span style={brandBadgeStyle}>{data.proizvod.brend}</span>
                <h1 style={titleStyle}>{data.proizvod.naziv}</h1>
                <div style={typeBadgeStyle}>{data.proizvod.tip}</div>
              </div>

              <div style={ratingBoxStyle}>
                <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '5px' }}>Tvoja ocena:</div>
                <div>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={star}
                      onClick={() => handleRate(star)}
                      style={{
                        cursor: 'pointer',
                        fontSize: '24px',
                        color: star <= userRating ? '#f1c40f' : '#e2e8f0'
                      }}
                    >
                      ★
                    </span>
                  ))}
                </div>
                {userRating > 0 && (
                  <button onClick={handleRemoveRate} style={removeRateBtn}>Ukloni ocenu</button>
                )}
              </div>
            </div>
          </div>

          <div style={sectionStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={sectionTitleStyle}>Sastojci</h3>
            <button 
              onClick={() => {
                setIsEditing(!isEditing);
                setNewIngredients(data.sastojci.map(s => s.naziv).join(', '));
              }} 
              style={editBtnStyle}
            >
              {isEditing ? "Otkaži" : "Izmeni sastav"}
            </button>
          </div>

          {isEditing ? (
            <div style={editContainerStyle}>
              <textarea 
                style={textAreaStyle}
                value={newIngredients}
                onChange={(e) => setNewIngredients(e.target.value)}
                placeholder="Unesite sastojke razdvojene zarezom (npr: Voda, Glicerin, Retinol)"
              />
              <button onClick={handleUpdateIngredients} style={saveBtnStyle}>Sačuvaj izmene</button>
            </div>
          ) : (
            <div style={ingredientsGridStyle}>
              {data.sastojci.map((s, index) => (
                <div key={index} style={ingredientCardStyle}>
                  <div style={ingNameStyle}>{s.naziv}</div>
                  <div style={ingTypeStyle}>{s.tip || "Sastojak"}</div>
                </div>
              ))}
            </div>
          )}
        </div>
          <div style={sectionStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={sectionTitleStyle}>Dostupnost</h3>
              <button onClick={handleGeoSearch} disabled={geoLoading} style={geoBtnStyle}>
                {geoLoading ? "Učitavanje" : "Proveri blizinu"}
              </button>
            </div>
            
            {geoError && <p style={{ color: '#64748b', fontSize: '13px', marginTop: '10px' }}>{geoError}</p>}
            
            <div style={{ marginTop: '15px' }}>
              {apoteke.map((ap, idx) => (
                <div key={idx} style={pharmacyRowStyle}>
                  <span>{ap.naziv}</span>
                  <span style={{ color: '#94a3b8' }}>{ap.udaljenost} km</span>
                </div>
              ))}
            </div>
          </div>

          <div style={dividerStyle}></div>

          <div style={dividerStyle}></div>

          <div style={sectionStyle}>
            <h3 style={sectionTitleStyle}>Iskustva korisnika</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {recenzije.length > 0 ? (
                recenzije.map((r) => (
                  <div key={r.korisnikId} style={reviewRowStyle}>
                    <div>
                      <div style={{ fontWeight: '600', color: '#1e293b' }}>{r.username}</div>
                      <div style={{ color: '#f1c40f', fontSize: '12px' }}>{'★'.repeat(r.ocena)}</div>
                    </div>
                    {r.korisnikId !== userId && (
                      <button 
                        onClick={() => navigate(`/chat/${r.korisnikId}`)}
                        style={chatBtnStyle}
                      >
                        Pitaj za iskustvo
                      </button>
                    )}
                  </div>
                ))
              ) : (
                <p style={{ color: '#94a3b8', fontSize: '14px' }}>Budite prvi koji će oceniti ovaj proizvod.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


const containerStyle = { maxWidth: '850px', margin: '0 auto', padding: '20px' };
const mainCardStyle = { background: 'white', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' };
const headerStyle = { padding: '40px' };
const titleStyle = { fontSize: '32px', color: '#1e293b', margin: '8px 0', fontWeight: '800' };
const brandBadgeStyle = { color: '#3b82f6', fontWeight: '700', fontSize: '13px', textTransform: 'uppercase' };
const typeBadgeStyle = { display: 'inline-block', padding: '4px 10px', background: '#eff6ff', borderRadius: '6px', color: '#3b82f6', fontSize: '13px', fontWeight: '600' };
const sectionStyle = { padding: '30px 40px' };
const sectionTitleStyle = { fontSize: '18px', color: '#1e293b', marginBottom: '20px', fontWeight: '700' };
const dividerStyle = { height: '1px', background: '#f1f5f9' };

const ingredientsGridStyle = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '12px' };
const ingredientCardStyle = { padding: '12px', background: '#f8fafc', borderRadius: '10px', border: '1px solid #f1f5f9' };
const ingNameStyle = { fontWeight: '600', color: '#334155', fontSize: '14px' };
const ingTypeStyle = { fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase' };

const ratingBoxStyle = { textAlign: 'right', minWidth: '150px' };
const removeRateBtn = { background: 'none', border: 'none', color: '#ef4444', fontSize: '11px', cursor: 'pointer', textDecoration: 'underline', marginTop: '5px' };

const reviewRowStyle = { 
  display: 'flex', 
  justifyContent: 'space-between', 
  alignItems: 'center', 
  padding: '15px', 
  background: '#f8fafc', 
  borderRadius: '12px' 
};

const chatBtnStyle = {
  background: 'white',
  border: '1px solid #e2e8f0',
  padding: '8px 16px',
  borderRadius: '8px',
  fontSize: '13px',
  cursor: 'pointer',
  fontWeight: '600',
  color: '#1e293b',
  transition: 'all 0.2s'
};

const msgStyle = { textAlign: 'center', marginTop: '100px', color: '#64748b' };
const geoBtnStyle = { background: 'none', border: '1px solid #e2e8f0', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', cursor: 'pointer', color: '#64748b' };
const pharmacyRowStyle = { display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontSize: '14px', borderBottom: '1px solid #f8fafc' };

const editBtnStyle = { 
  background: 'none', 
  border: '1px solid #cbd5e1', 
  padding: '5px 12px', 
  borderRadius: '6px', 
  fontSize: '12px', 
  cursor: 'pointer', 
  color: '#64748b' 
};

const editContainerStyle = { display: 'flex', flexDirection: 'column', gap: '10px' };

const textAreaStyle = { 
  width: '100%', 
  height: '80px', 
  padding: '10px', 
  borderRadius: '8px', 
  border: '1px solid #e2e8f0', 
  fontFamily: 'inherit',
  fontSize: '14px'
};

const saveBtnStyle = { 
  alignSelf: 'flex-end', 
  background: '#3b82f6', 
  color: 'white', 
  border: 'none', 
  padding: '8px 20px', 
  borderRadius: '8px', 
  cursor: 'pointer', 
  fontWeight: '600' 
};

export default ProductDetails;