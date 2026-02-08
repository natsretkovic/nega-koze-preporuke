import { useState, useEffect } from 'react';
import Navbar from '../components/navbar';
import { apiService } from '../services/apiService';
import ProductCard from '../components/productCard';

export default function Trending() {
  const [loading, setLoading] = useState(true);
  const [results, setResults] = useState([]);

  useEffect(() => {
    const fetchTrending = async () => {
      setLoading(true);
      try {
        const data = await apiService.getTrendingProducts();
        setResults(data);
      } catch (err) {
        console.error("Greška kod trendova", err);
        setResults([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTrending();
  }, []);

  return (
    <div style={{ background: '#f4f7f6', minHeight: '100vh' }}>
      <Navbar />
      
      <div style={containerStyle}>
        <header style={{ textAlign: 'center', marginBottom: '30px' }}>
          <p style={{ color: '#7f8c8d' }}>
            Proizvodi koje korisnici najčešće posećuju
          </p>
        </header>

        <div style={resultsGridStyle}>
          {loading ? (
            <p style={{ gridColumn: '1/-1', textAlign: 'center' }}>Učitavanje</p>
          ) : results.length > 0 ? (
            results.map((proizvod) => (
              <ProductCard key={proizvod.id} proizvod={proizvod} />
            ))
          ) : (
            <p style={{ gridColumn: '1/-1', textAlign: 'center', color: '#95a5a6' }}>
              Nema podataka o trendovima
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

const containerStyle = { 
  padding: '40px 20px', 
  maxWidth: '1000px',
  margin: '0 auto' 
};

const resultsGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
  gap: '25px',
  marginTop: '20px',
  paddingBottom: '50px'
};