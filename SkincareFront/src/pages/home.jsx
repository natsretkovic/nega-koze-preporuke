import { useNavigate } from 'react-router-dom';

export default function Home() {
  const navigate = useNavigate();

  return (
    <div style={containerStyle}>
      <div style={contentBoxStyle}>
        <h1 style={titleStyle}>Preporuka preparata za negu kože</h1>
        
        <p style={subtitleStyle}>
          Pronađi proizvode po tvojoj meri, proveri recenzije 
          i lociraj najbliže apoteke u par klikova.
        </p>

        <div style={buttonGroupStyle}>
          <button 
            onClick={() => navigate('/login')} 
            style={primaryBtnStyle}
            onMouseOver={(e) => e.target.style.transform = 'translateY(-2px)'}
            onMouseOut={(e) => e.target.style.transform = 'translateY(0)'}
          >
            Prijavi se
          </button>
          
          <button 
            onClick={() => navigate('/register')} 
            style={secondaryBtnStyle}
            onMouseOver={(e) => e.target.style.backgroundColor = 'rgba(23, 50, 203, 0.05)'}
            onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
          >
            Registruj se
          </button>
        </div>
      </div>
    </div>
  );
}

const containerStyle = {
  height: '100vh',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  backgroundColor: '#ffffff',
  padding: '0 20px'
};

const contentBoxStyle = {
  maxWidth: '800px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  textAlign: 'center'
};

const titleStyle = {
  fontSize: '3.5rem',
  fontWeight: '700',
  marginBottom: '20px',
  color: '#1a1a1a',
  lineHeight: '1.1',
  letterSpacing: '-1.5px'
};

const subtitleStyle = {
  maxWidth: '500px',
  fontSize: '1.2rem',
  marginBottom: '40px',
  color: '#5f6368',
  lineHeight: '1.6'
};

const buttonGroupStyle = {
  display: 'flex', 
  gap: '16px'
};

const primaryBtnStyle = {
  padding: '14px 32px',
  backgroundColor: '#1732cb',
  color: '#ffffff',
  border: 'none',
  borderRadius: '12px',
  fontSize: '1rem',
  fontWeight: '600',
  cursor: 'pointer',
  transition: 'all 0.2s ease-in-out',
  boxShadow: '0 8px 20px rgba(23, 50, 203, 0.15)'
};

const secondaryBtnStyle = {
  padding: '14px 32px',
  backgroundColor: 'transparent',
  color: '#1732cb',
  border: '2px solid #1732cb',
  borderRadius: '12px',
  fontSize: '1rem',
  fontWeight: '600',
  cursor: 'pointer',
  transition: 'all 0.2s ease-in-out'
};