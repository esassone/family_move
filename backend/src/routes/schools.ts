import { Router } from 'express';
import { geocodeAddress } from '../services/geocoding';
import { findNearbySchools } from '../services/schools';

const router = Router();

router.get('/', async (req, res) => {
    const { address, lat, lon } = req.query;

    if (!address && (!lat || !lon)) {
        return res.status(400).json({ error: 'Address or Lat/Lon required' });
    }

    try {
        let latitude: number | undefined;
        let longitude: number | undefined;

        if (lat && lon) {
            latitude = parseFloat(lat as string);
            longitude = parseFloat(lon as string);
        } else if (address) {
            const coords = await geocodeAddress(address as string);
            if (coords) {
                latitude = coords.lat;
                longitude = coords.lon;
            }
        }

        if (latitude === undefined || longitude === undefined) {
            return res.status(404).json({ error: 'Could not locate address' });
        }

        const schools = await findNearbySchools(latitude, longitude);
        res.json({
            coords: { lat: latitude, lon: longitude },
            schools
        });

    } catch (error) {
        console.error('Error fetching schools:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
