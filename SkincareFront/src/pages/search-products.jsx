import { useState } from 'react';
import Navbar from '../components/navbar';
import Card from '../components/card';
import Input from '../components/input';
import Button from '../components/button';
import { apiService } from '../services/apiService';
import ProductCard from '../components/productCard';

export default function SearchProducts() {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchType, setSearchType] = useState('naziv');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);

  const handleSearchClick = async (e) => {
    e.preventDefault();

    if (!searchTerm) return;

    setLoading(true);
    try {
        let data;
        if (searchType === 'naziv') {
            data = await apiService.searchByName(searchTerm);
        } 
        else {
            data = await apiService.searchByIngredient(searchTerm);
        }
        console.log(data);
        setResults(data);
        } 
        catch (err) {
            console.error(err);
            setResults([]);
        } finally {
            setLoading(false);
        }
    };

  return (
    <div style={{ background: '#f4f7f6', minHeight: '100vh' }}>
      <Navbar />
      
      <div style={containerStyle}>
        <header style={{ textAlign: 'center', marginBottom: '30px' }}>
          <p style={{ color: '#7f8c8d' }}>Izaberite način pretrage i unesite pojam</p>
        </header>

        <Card>
          <form onSubmit={handleSearchClick} style={formStyle}>
            
            <div style={radioGroupStyle}>
              <label style={radioLabelStyle}>
                <input 
                  type="radio" 
                  name="searchType"
                  value="naziv" 
                  checked={searchType === 'naziv'} 
                  onChange={(e) => setSearchType(e.target.value)} 
                  style={radioInputStyle}
                />
                Po nazivu proizvoda
              </label>

              <label style={radioLabelStyle}>
                <input 
                  type="radio" 
                  name="searchType"
                  value="sastojak" 
                  checked={searchType === 'sastojak'} 
                  onChange={(e) => setSearchType(e.target.value)} 
                  style={radioInputStyle}
                />
                Po sastojku
              </label>
            </div>

            <div style={inputGroupStyle}>
              <div style={{ flex: 1 }}>
                <Input 
                  placeholder={searchType === 'naziv' ? "Unesite ime proizvoda" : "Unesite sastojak (npr. Retinol, vitamin C)..."}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div style={{ width: '140px' }}>
                <Button 
                  text={loading ? "Sačekajte..." : "Pretraži"} 
                  type="submit" 
                  disabled={loading}
                />
              </div>
            </div>

          </form>
        </Card>
        <div style={resultsGridStyle}>
          {loading ? (
            <p style={{ gridColumn: '1/-1', textAlign: 'center' }}>Učitavanje</p>
          ) : results.length > 0 ? (
            results.map((proizvod) => (
              <ProductCard key={proizvod.id} proizvod={proizvod} />
            ))
          ) : (
            searchTerm && !loading && (
              <p style={{ gridColumn: '1/-1', textAlign: 'center', color: '#95a5a6' }}>
                Nismo pronašli nijedan proizvod. Pokušajte ponovo!
              </p>
            )
          )}
        </div>
      </div>
    </div>
  );
}

const containerStyle = { 
  padding: '40px 20px', 
  maxWidth: '800px', 
  margin: '0 auto' 
};

const formStyle = { 
  display: 'flex', 
  flexDirection: 'column', 
  gap: '20px' 
};

const radioGroupStyle = { 
  display: 'flex', 
  gap: '30px', 
  justifyContent: 'center', 
  padding: '10px',
  borderBottom: '1px solid #eee',
  marginBottom: '10px'
};

const radioLabelStyle = { 
  display: 'flex', 
  alignItems: 'center', 
  cursor: 'pointer', 
  fontSize: '16px', 
  fontWeight: '500',
  color: '#34495e'
};

const radioInputStyle = { 
  marginRight: '10px', 
  width: '18px', 
  height: '18px',
  accentColor: '#3498db'
};

const inputGroupStyle = { 
  display: 'flex', 
  gap: '10px', 
  alignItems: 'center' 
};
const resultsGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
  gap: '25px',
  marginTop: '40px',
  paddingBottom: '50px'
};