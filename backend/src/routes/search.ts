import { Router } from 'express';
import { searchMercadoLibre } from '../services/scrapers/mercadolibre';
import { searchZonaprop } from '../services/scrapers/zonaprop';
import { searchArgenprop } from '../services/scrapers/argenprop';
import { searchRemax } from '../services/scrapers/remax';

const router = Router();

router.get('/', async (req, res) => {
    try {
        const { maxPrice, locations, sites } = req.query;
        
        let locationList: string[] = [];
        if (locations && typeof locations === 'string') {
            locationList = locations.split(',').map(l => l.trim().toLowerCase());
        }

        let siteList: string[] = [];
        if (sites && typeof sites === 'string') {
            siteList = sites.split(',').map(s => s.trim().toLowerCase());
        }

        console.log(`Starting search: maxPrice=${maxPrice || 'none'}, locations=${locationList.join(',') || 'default'}, sites=${siteList.join(',') || 'all'}`);
        
        let results: any[] = [];
        
        // Execute selected scrapers
        const promises = [];
        if (siteList.length === 0 || siteList.includes('mercadolibre')) {
            promises.push(searchMercadoLibre(locationList));
        }
        
        if (siteList.includes('zonaprop')) {
            promises.push(searchZonaprop(locationList));
        }

        if (siteList.includes('argenprop')) {
            promises.push(searchArgenprop(locationList));
        }

        if (siteList.includes('remax')) {
            promises.push(searchRemax(locationList));
        }

        const scrapedResults = await Promise.all(promises);
        results = scrapedResults.flat();
        
        if (maxPrice) {
            const max = parseFloat(maxPrice as string);
            results = results.filter(house => {
                // Handle different currencies and symbols (US$, USD, U$D, $)
                const cleanPrice = house.price.replace(/US\$|USD|U\$D|\$|\./g, '').trim();
                const priceValue = parseFloat(cleanPrice);
                
                // If the price is clearly in USD
                if (house.price.match(/US\$|USD|U\$D/i) || priceValue > 5000) {
                    return priceValue <= max;
                }
                return true; // Keep others (likely pesos but lower value)
            });
        }
        
        res.json(results);
    } catch (error) {
        console.error('Search failed:', error);
        res.status(500).json({ error: 'Search failed' });
    }
});

export default router;
