import React, { useEffect, useState } from 'react';
import { searchHouses, saveHouse, getSavedHouses } from '../api/api';
import type { House } from '../api/api';
import { HouseCard } from '../components/HouseCard';
import { SkeletonCard } from '../components/SkeletonCard';
import './SearchPage.css';

export const SearchPage: React.FC = () => {
  const [houses, setHouses] = useState<House[]>([]);
  const [savedUrls, setSavedUrls] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [selectedLocations, setSelectedLocations] = useState<string[]>(['olivos', 'martinez']);
  const [selectedSites, setSelectedSites] = useState<string[]>(['mercadolibre', 'argenprop', 'remax']);

  const locationsOptions = ['olivos', 'martinez'];
  const sitesOptions = [
      { id: 'mercadolibre', name: 'Mercado Libre' },
      { id: 'argenprop', name: 'Argenprop' },
      { id: 'remax', name: 'RE/MAX' },
      { id: 'zonaprop', name: 'Zonaprop (Bloqueado)' }
  ];

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const priceValue = maxPrice ? parseInt(maxPrice) : undefined;
      const [searchResults, saved] = await Promise.all([
        searchHouses(priceValue, selectedLocations, selectedSites),
        getSavedHouses()
      ]);
      setHouses(searchResults);
      setSavedUrls(new Set(saved.map(h => h.url || h.link || '')));
    } catch (err) {
      setError('Error fetching data. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleLocation = (loc: string) => {
    setSelectedLocations(prev => 
        prev.includes(loc) 
          ? prev.filter(l => l !== loc) 
          : [...prev, loc]
    );
  };

  const toggleSite = (siteId: string) => {
    setSelectedSites(prev => 
        prev.includes(siteId) 
          ? prev.filter(s => s !== siteId) 
          : [...prev, siteId]
    );
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSave = async (house: House) => {
    try {
      await saveHouse(house);
      setSavedUrls(prev => new Set(prev).add(house.link || house.url || ''));
      alert('Casa guardada!');
    } catch (err: any) {
        if (err.message === 'House already saved') {
             alert('Esta casa ya está guardada.');
             return;
        }
      alert('Error al guardar la casa.');
      console.error(err);
    }
  };

  return (
    <div className="search-page">
      <header className="page-header">
        <h1>Buscar Casas</h1>
        <p>Zona Norte: Olivos y Martinez (Con Jardin y Pileta)</p>
        
        <div className="filters-bar">
          <div className="filter-group">
            <label>Sitios:</label>
            <div className="checkbox-group">
                {sitesOptions.map(site => (
                    <label key={site.id} className="checkbox-label">
                        <input 
                            type="checkbox" 
                            checked={selectedSites.includes(site.id)}
                            onChange={() => toggleSite(site.id)}
                            disabled={site.id === 'zonaprop'}
                        />
                        {site.name}
                    </label>
                ))}
            </div>
          </div>

          <div className="filter-group">
            <label>Ubicaciones:</label>
            <div className="checkbox-group">
                {locationsOptions.map(loc => (
                    <label key={loc} className="checkbox-label">
                        <input 
                            type="checkbox" 
                            checked={selectedLocations.includes(loc)}
                            onChange={() => toggleLocation(loc)}
                        />
                        {loc.charAt(0).toUpperCase() + loc.slice(1)}
                    </label>
                ))}
            </div>
          </div>

          <div className="filter-group">
            <label htmlFor="maxPrice">Precio Máximo (USD):</label>
            <input 
              type="number" 
              id="maxPrice" 
              value={maxPrice} 
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Ej: 500000"
              className="filter-input"
            />
          </div>
          <button className="btn-primary" onClick={fetchData} disabled={loading || selectedLocations.length === 0 || selectedSites.length === 0}>
            {loading ? 'Buscando...' : 'Actualizar Búsqueda'}
          </button>
        </div>
      </header>

      {error && <div className="error-message">{error}</div>}

      {loading && (
          <div className="houses-grid">
              {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
      )}

      {!loading && !error && (
        <div className="houses-grid">
          {houses.map((house, index) => (
            <HouseCard
              key={`${house.id}-${index}`}
              house={house}
              onSave={handleSave}
              isSaved={savedUrls.has(house.link || house.url || '')}
            />
          ))}
        </div>
      )}
      
      {!loading && !error && houses.length === 0 && (
          <p>No se encontraron resultados.</p>
      )}
    </div>
  );
};
