import axios from 'axios';

interface Coordinates {
    lat: number;
    lon: number;
}

export const geocodeAddress = async (address: string): Promise<Coordinates | null> => {
    try {
        // Try to be specific
        let query = address;
        if (!address.toLowerCase().includes('argentina')) {
            query = `${address}, Buenos Aires, Argentina`;
        }
        
        const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`;
        
        // Respect Nominatim usage policy
        await new Promise(resolve => setTimeout(resolve, 1000));

        const response = await axios.get(url, {
             headers: {
                'User-Agent': 'FamilyHouseFinder/1.0'
            }
        });

        if (response.data && response.data.length > 0) {
            return {
                lat: parseFloat(response.data[0].lat),
                lon: parseFloat(response.data[0].lon)
            };
        }
        return null;
    } catch (error) {
        console.error('Geocoding error:', error);
        return null;
    }
}
