import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { supabase } from './services/supabaseClient';
import './App.css';
import Home from './pages/home';
import Login from './pages/login';
import Register from './pages/register';
import Dashboard from './pages/profile-dash';
import SearchProducts from './pages/search-products';
import ProductDetails from './pages/product-info';
import Recommendations from './pages/recommend';
import Chat from './pages/messages';
import Trending from './pages/trending';

function App() {
  const [session, setSession] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/profile-dashboard" element={< Dashboard />} />
        <Route path="/search-products" element={< SearchProducts />} />
        <Route path="/product-info/:id" element={<ProductDetails />} />
        <Route path="/recommendations" element={<Recommendations />} />
        <Route path="/chat/:partnerId?" element={<Chat mojId={session?.user?.id} />} />
        <Route path="/trending" element={<Trending/>}/>
      </Routes>
    </Router>
  );
}

export default App;