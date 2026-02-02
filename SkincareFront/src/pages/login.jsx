import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabaseClient';
import Card from '../components/card';
import Input from '../components/input';
import Button from '../components/button';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError("Pogrešan email ili lozinka.");
      setLoading(false);
    } else {
      navigate('/profile-dashboard');
    }
  };

  return (
    <div className="page-center">
      <Card title="Prijavi se">
        <form onSubmit={handleLogin}>
          {error && (
            <div style={{ color: 'red', marginBottom: '10px', textAlign: 'center' }}>
              {error}
            </div>
          )}
          
          <Input 
            label="Email" 
            type="email" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input 
            label="Lozinka" 
            type="password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <div style={{ marginTop: '20px' }}>
            <Button 
              text={loading ? "Prijava" : "Uloguj se"} 
              type="submit" 
              disabled={loading}
            />
          </div>
          
          <p style={{ textAlign: 'center', marginTop: '15px', fontSize: '14px' }}>
            Nemaš nalog? <span onClick={() => navigate('/register')} style={{ color: 'blue', cursor: 'pointer' }}>Registruj se</span>
          </p>
        </form>
      </Card>
    </div>
  );
}