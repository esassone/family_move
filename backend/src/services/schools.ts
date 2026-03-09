import axios from 'axios';

interface School {
    name: string;
    lat: number;
    lon: number;
    distance?: number;
}

export const findNearbySchools = async (lat: number, lon: number, radius: number = 1000): Promise<School[]> => {
    // Overpass QL
    const query = `
        [out:json];
        (
          node["amenity"="school"](around:${radius},${lat},${lon});
          way["amenity"="school"](around:${radius},${lat},${lon});
          relation["amenity"="school"](around:${radius},${lat},${lon});
        );
        out center;
    `;
    const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;

    try {
        const response = await axios.get(url);
        const elements = response.data.elements || [];
        
        return elements.map((el: any) => ({
            name: (el.tags && el.tags.name) || 'Escuela sin nombre',
            lat: el.lat || (el.center && el.center.lat),
            lon: el.lon || (el.center && el.center.lon)
        })).filter((s: any) => s.lat && s.lon);
    } catch (error) {
        console.error('Schools search error:', error);
        return [];
    }
}
