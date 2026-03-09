import React, { useEffect, useState } from 'react';
import { getSavedHouses, deleteHouse, getSchools } from '../api/api';
import type { House, School } from '../api/api';
import { HouseCard } from '../components/HouseCard';
import { SchoolsMap } from '../components/SchoolsMap';
import { SkeletonCard } from '../components/SkeletonCard';
import './SearchPage.css'; // Reuse styles

export const SavedPage: React.FC = () => {
  const [houses, setHouses] = useState<House[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedHouse, setSelectedHouse] = useState<House | null>(null);
  const [schoolsData, setSchoolsData] = useState<{ coords: {lat: number, lon: number}, schools: School[] } | null>(null);
  const [loadingSchools, setLoadingSchools] = useState(false);

  const fetchSaved = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getSavedHouses();
      setHouses(data);
    } catch (err) {
      setError('Error loading saved houses.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSaved();
  }, []);

  const handleDelete = async (id: number | string) => {
    if (!window.confirm('¿Estás seguro de que quieres eliminar esta casa?')) {
      return;
    }
    try {
      await deleteHouse(id);
      setHouses(prev => prev.filter(h => h.id !== id));
    } catch (err) {
      alert('Error al eliminar la casa.');
      console.error(err);
    }
  };

  const handleShowSchools = async (house: House) => {
    setSelectedHouse(house);
    setLoadingSchools(true);
    setSchoolsData(null);
    try {
        const query = house.address || house.title || house.location || '';
        const data = await getSchools(query);
        setSchoolsData(data);
    } catch (err) {
        console.error(err);
        alert('No se pudieron cargar los colegios o ubicar la casa.');
        setSelectedHouse(null);
    } finally {
        setLoadingSchools(false);
    }
  };

  return (
    <div className="search-page">
      <header className="page-header">
        <h1>Casas Guardadas</h1>
      </header>

      {error && <div className="error-message">{error}</div>}

      {loading && (
          <div className="houses-grid">
              {[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
      )}

      {!loading && !error && (
        <div className="houses-grid">
          {houses.map((house) => (
            <HouseCard
              key={house.id}
              house={house}
              onDelete={handleDelete}
              onShowSchools={handleShowSchools}
              isSaved={true}
            />
          ))}
        </div>
      )}

      {!loading && !error && houses.length === 0 && (
          <p>No tienes casas guardadas aún.</p>
      )}

      {selectedHouse && (
        <div className="modal-overlay">
            <div className="modal-content">
                <div className="modal-header">
                    <h2>Colegios cerca</h2>
                    <button className="btn-danger" onClick={() => setSelectedHouse(null)}>Cerrar</button>
                </div>
                
                {loadingSchools && (
                    <div className="loading-container">
                        <div className="loader"></div>
                        <p>Buscando ubicación y colegios...</p>
                    </div>
                )}
                
                {!loadingSchools && schoolsData && (
                    <>
                        <p><strong>Ubicación:</strong> {selectedHouse.address || selectedHouse.title}</p>
                        <SchoolsMap 
                            center={schoolsData.coords} 
                            schools={schoolsData.schools}
                            houseAddress={selectedHouse.address || selectedHouse.title || ''}
                        />
                        <h3>Lista de Colegios ({schoolsData.schools.length})</h3>
                        <ul className="schools-list">
                            {schoolsData.schools.map((s, i) => (
                                <li key={i}>{s.name}</li>
                            ))}
                        </ul>
                    </>
                )}
            </div>
        </div>
      )}
    </div>
  );
};
