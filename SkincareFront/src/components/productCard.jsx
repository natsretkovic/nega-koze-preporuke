import React from 'react';
import { useNavigate } from 'react-router-dom';

const ProductCard = ({ proizvod }) => {
  const navigate = useNavigate();

  return (
    <div style={cardStyle} onClick={() => navigate(`/product-info/${proizvod.id}`)}>
      <h4 style={{ color: '#3498db', margin: '0' }}>{proizvod.brend}</h4>
      <h3 style={{ margin: '5px 0' }}>{proizvod.naziv}</h3>
      <p style={{ color: '#666', fontSize: '14px' }}>Tip: {proizvod.tip}</p>
      
      <p style={{ color: '#3498db', fontSize: '12px', marginTop: 'auto' }}>
        Pogledaj detalje
      </p>
    </div>
  );
};

const cardStyle = {
  border: '1px solid #ccc',
  padding: '15px',
  borderRadius: '8px',
  cursor: 'pointer',
  background: 'white',
  display: 'flex',
  flexDirection: 'column',
  height: '150px'
};

export default ProductCard;