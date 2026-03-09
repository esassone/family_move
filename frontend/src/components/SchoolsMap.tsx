import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import type { School } from '../api/api';
import L from 'leaflet';

// Fix default icon issue with Vite/Webpack
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
    iconRetinaUrl,
    iconUrl,
    shadowUrl,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    tooltipAnchor: [16, -28],
    shadowSize: [41, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

interface SchoolsMapProps {
    center: { lat: number; lon: number };
    schools: School[];
    houseAddress: string;
}

const ChangeView: React.FC<{ center: { lat: number; lon: number } }> = ({ center }) => {
    const map = useMap();
    map.setView([center.lat, center.lon], 14);
    return null;
}

export const SchoolsMap: React.FC<SchoolsMapProps> = ({ center, schools, houseAddress }) => {
    return (
        <div style={{ height: '400px', width: '100%', marginBottom: '1rem', borderRadius: '8px', overflow: 'hidden' }}>
            <MapContainer center={[center.lat, center.lon]} zoom={14} style={{ height: '100%', width: '100%' }}>
                <ChangeView center={center} />
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                
                {/* House Marker - Red Color Override if possible, but default blue is fine for now */}
                <Marker position={[center.lat, center.lon]}>
                    <Popup>
                        <strong>Casa:</strong><br/>{houseAddress}
                    </Popup>
                </Marker>

                {/* School Markers */}
                {schools.map((school, idx) => (
                    <Marker key={idx} position={[school.lat, school.lon]}>
                        <Popup>
                            <strong>Escuela:</strong><br/>{school.name}
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>
        </div>
    );
};
