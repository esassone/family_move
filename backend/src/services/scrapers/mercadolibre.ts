import axios from 'axios';
import * as cheerio from 'cheerio';

interface ScrapedHouse {
  source: 'Mercado Libre';
  id: string;
  title: string;
  price: string;
  location: string;
  link: string;
  image: string;
  description?: string;
}

const DEFAULT_LOCATIONS = [
  'olivos',
  'martinez'
];

export const searchMercadoLibre = async (locations: string[] = DEFAULT_LOCATIONS): Promise<ScrapedHouse[]> => {
  const results: ScrapedHouse[] = [];
  
  const targetLocations = locations.length > 0 ? locations : DEFAULT_LOCATIONS;

  for (const location of targetLocations) {
    try {
        // Construct a search URL.
        // We look for: Casas (Houses), Venta (Sale), Location
        // We append "con jardin y pileta" to the search term to filter naturally
        const query = `casas venta ${location} con jardin y pileta`;
        const url = `https://inmuebles.mercadolibre.com.ar/${query.replace(/ /g, '-')}`;
        
        console.log(`Scraping URL: ${url}`);

        const response = await axios.get(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
        });

        const $ = cheerio.load(response.data);

        $('.ui-search-layout__item').each((_, element) => {
            const title = $(element).find('.poly-component__title').text().trim();
            const price = $(element).find('.andes-money-amount__fraction').first().text().trim();
            const currency = $(element).find('.andes-money-amount__currency-symbol').first().text().trim();
            const locationText = $(element).find('.poly-component__location').text().trim();
            const link = $(element).find('a.poly-component__title').attr('href');
            const image = $(element).find('img.poly-component__picture').attr('data-src') || $(element).find('img.poly-component__picture').attr('src');
            
            // Extract ID from link
            let id = '';
            if (link) {
                const match = link.match(/MLA-(\d+)/);
                if (match) {
                    id = `MLA${match[1]}`;
                } else {
                    id = link; // Fallback
                }
            }

            if (title && link) {
                results.push({
                    source: 'Mercado Libre',
                    id,
                    title,
                    price: `${currency} ${price}`,
                    location: locationText,
                    link: link.split('#')[0], // Remove anchor
                    image: image || '',
                });
            }
        });

    } catch (error) {
        console.error(`Error scraping Mercado Libre for ${location}:`, error);
    }
  }

  return results;
};
