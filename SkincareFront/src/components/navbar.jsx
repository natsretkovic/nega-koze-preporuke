import { useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabaseClient';

export default function Navbar() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  return (
    <nav style={navStyle}>
      <div style={linksContainer}>
        <span onClick={() => navigate('/profile-dashboard')} style={linkItem}>Profil</span>
        <span onClick={() => navigate('/search-products')} style={linkItem}>Pretrazi proizvode</span>
        <span onClick={() => navigate('/recommendations')} style={linkItem}>Personalizovana preporuka</span>
        <span onClick={() => navigate('/chat')} style={linkItem}>Poruke</span>
        <span onClick={() => navigate('/trending')} style={linkItem}>Proizvodi u trendu</span>
      </div>
      <button onClick={handleLogout} style={logoutBtn}>Odjavi se</button>
    </nav>
  );
}

const navStyle = { display: 'flex', justifyContent: 'space-between', padding: '15px 5%', background: '#fff', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', alignItems: 'center' };
const linksContainer = { display: 'flex', gap: '20px' };
const linkItem = { cursor: 'pointer', fontSize: '14px', fontWeight: '500' };
const logoutBtn = { background: '#ff4d4d', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '5px', cursor: 'pointer' };