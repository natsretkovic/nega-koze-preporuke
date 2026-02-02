import React, { useState } from 'react';
import { apiService } from '../services/apiService';
import ProductCard from '../components/productCard';
import Navbar from '../components/navbar';
import '../App.css';

export default function Recommendations() {
  const [inputs, setInputs] = useState({ tipKoze: '', stanjeKoze: '', alergija: '' });
  const [proizvodi, setProizvodi] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setInputs({ ...inputs, [e.target.name]: e.target.value });
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await apiService.getRecommendations(inputs.tipKoze, inputs.stanjeKoze, inputs.alergija);
      setProizvodi(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="recommendations-layout">
        <aside className="recommendations-sidebar">
          <h3 className="recommendations-title">Preporuka</h3>
          <form onSubmit={handleSearch} className="recommendations-form">
            <label className="recommendations-label">Tip kože</label>
            <select name="tipKoze" value={inputs.tipKoze} onChange={handleChange} required className="recommendations-input">
              <option value="">Izaberi</option>
              <option value="Suva">Suva</option>
              <option value="Masna">Masna</option>
              <option value="Kombinovana">Kombinovana</option>
              <option value="Normalna">Normalna</option>
            </select>

            <label className="recommendations-label">Problem</label>
            <select name="stanjeKoze" value={inputs.stanjeKoze} onChange={handleChange} required className="recommendations-input">
              <option value="">Izaberi</option>
              <option value="Akne">Akne</option>
              <option value="Bore">Bore</option>
              <option value="Ostecena">Ostecena</option>
              <option value="Osetljiva">Osetljiva</option>
              <option value="Dehidrirana">Dehidrirana</option>
              <option value="Tekstura">Tekstura</option>
              <option value="Hiperpigmentacije">Hiperpigmentacije</option>
              <option value="Zrela">Zrela</option>

            </select>

            <label className="recommendations-label">Alergija (opciono)</label>
            <input
              type="text"
              name="alergija"
              value={inputs.alergija}
              onChange={handleChange}
              className="recommendations-input"
            />

            <button type="submit" disabled={loading} className="recommendations-button">
              {loading ? '...' : 'Primeni'}
            </button>
          </form>
        </aside>

        <main className="recommendations-content">
          <div className="recommendations-grid">
            {proizvodi.length > 0 ? (
              proizvodi.map(p => <ProductCard key={p.id} proizvod={p} />)
            ) : (
              !loading && <p className="no-results">Nema rezultata</p>
            )}
          </div>
        </main>
      </div>
    </>
  );
}