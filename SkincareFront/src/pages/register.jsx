import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../components/card';
import Input from '../components/input';
import Button from '../components/button';
import { supabase } from '../services/supabaseClient';

export default function Register() {
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    email: '',
    password: ''
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e, field) => {
    setFormData({ ...formData, [field]: e.target.value });
    if (error) setError('');
  };

  const validateForm = () => {
    if (!formData.fullName.trim()) return "Ime i prezime je obavezno";
    if (!formData.username.trim()) return "Korisničko ime je obavezno";
    if (!formData.email.trim()) return "Email je obavezan";
    if (!formData.password.trim()) return "Lozinka je obavezna";

    if (formData.password.length < 6) 
        return "Lozinka mora imati najmanje 6 karaktera.";

    return null;
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    const { data, error: sbError } = await supabase.auth.signUp({
      email: formData.email,
      password: formData.password,
    });

    if (sbError) {
      setError(sbError.message);
      setLoading(false);
      return;
    }

    if (data?.user) {
      const { error: dbError } = await supabase
        .from('users')
        .insert([
          { 
            id: data.user.id,
            imeiprezime: formData.fullName, 
            username: formData.username,
            email: formData.email
          }
        ]);

      if (dbError) {
        setError("Profil nije kreiran " + dbError.message);
      } else {
        alert("Uspešna registracija! Sada se možete ulogovati");
        navigate('/login');
      }
    }

    setLoading(false);
  };

  return (
    <div className="page-center">
      <Card title="Napravi nalog">
        <form onSubmit={handleRegister}>
          
          {error && (
            <div style={{ 
              color: '#dc2626', 
              backgroundColor: '#fef2f2', 
              padding: '10px', 
              borderRadius: '8px', 
              marginBottom: '15px',
              fontSize: '14px',
              textAlign: 'center',
              border: '1px solid #fee2e2'
            }}>
              {error}
            </div>
          )}

          <Input 
            label="Ime i prezime" 
            type="text" 
            placeholder="Petar Petrović"
            value={formData.fullName}
            onChange={(e) => handleChange(e, 'fullName')}
          />
          <Input 
            label="Korisničko ime" 
            type="text" 
            placeholder="peraperic123"
            value={formData.username}
            onChange={(e) => handleChange(e, 'username')}
          />
          <Input 
            label="Email" 
            type="email" 
            placeholder="email@primer.com"
            value={formData.email}
            onChange={(e) => handleChange(e, 'email')}
          />
          <Input 
            label="Lozinka" 
            type="password" 
            placeholder="******"
            value={formData.password}
            onChange={(e) => handleChange(e, 'password')}
          />
          
          <div style={{ marginTop: '20px' }}>
            <Button 
              text={loading ? "Slanje..." : "Registruj se"} 
              type="submit" 
              disabled={loading}
            />
          </div>

          <p style={{ textAlign: 'center', marginTop: '15px', fontSize: '14px', color: '#666' }}>
            Već imate nalog? <span onClick={() => navigate('/login')} style={{ color: '#007bff', cursor: 'pointer' }}>Prijavite se</span>
          </p>
        </form>
      </Card>
    </div>
  );
}