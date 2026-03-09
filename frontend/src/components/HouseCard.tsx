import React from 'react';
import type { House } from '../api/api';
import './HouseCard.css';

interface HouseCardProps {
  house: House;
  onSave?: (house: House) => void;
  onDelete?: (id: number | string) => void;
  onShowSchools?: (house: House) => void;
  isSaved?: boolean;
}

export const HouseCard: React.FC<HouseCardProps> = ({ house, onSave, onDelete, onShowSchools, isSaved }) => {
  const displayTitle = house.title || house.address || 'No title';
  const displayPrice = house.price || 'Consultar';
  const displayImage = house.image || house.image_url || 'https://via.placeholder.com/300x200?text=No+Image';
  const link = house.link || house.url;

  return (
    <div className="house-card">
      <div className="house-card-image" style={{ backgroundImage: `url(${displayImage})` }}>
        <span className="house-card-source">{house.source || 'Saved'}</span>
      </div>
      <div className="house-card-content">
        <h3 className="house-card-title">{displayTitle}</h3>
        <p className="house-card-price">{displayPrice}</p>
        <p className="house-card-location">{house.location}</p>
        
        <div className="house-card-actions">
          {link && (
            <a href={link} target="_blank" rel="noopener noreferrer" className="btn-link">
              Ver Original
            </a>
          )}

          {onShowSchools && (
              <button className="btn-link" onClick={() => onShowSchools(house)}>
                  Ver Colegios
              </button>
          )}
          
          {onSave && !isSaved && (
            <button className="btn-primary" onClick={() => onSave(house)}>
              Guardar
            </button>
          )}

           {isSaved && !onDelete && (
             <span className="saved-badge">Guardado</span>
           )}

          {onDelete && (
            <button className="btn-danger" onClick={() => house.id && onDelete(house.id)}>
              Eliminar
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
