import axios from 'axios';
import * as cheerio from 'cheerio';

interface ScrapedHouse {
  source: 'Argenprop';
  id: string;
  title: string;
  price: string;
  location: string;
  link: string;
  image: string;
}

const DEFAULT_LOCATIONS = ['olivos', 'martinez'];

export const searchArgenprop = async (locations: string[] = DEFAULT_LOCATIONS): Promise<ScrapedHouse[]> => {
  const results: ScrapedHouse[] = [];
  const targetLocations = locations.length > 0 ? locations : DEFAULT_LOCATIONS;

  for (const location of targetLocations) {
    try {
      // Clean location for URL
      const cleanLoc = location.toLowerCase().trim().replace(/ /g, '-');
      const url = `https://www.argenprop.com/casa-venta-localidad-${cleanLoc}-con-piscina-con-jardin`;
      
      console.log(`Scraping Argenprop: ${url}`);

      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
          'Accept-Language': 'es-ES,es;q=0.9',
        }
      });

      const $ = cheerio.load(response.data);

      $('.listing__item').each((_, element) => {
        const title = $(element).find('.card__title').text().trim() || 
                      $(element).find('.card__address').text().trim();
        
        const priceCurrency = $(element).find('.card__currency').text().trim();
        const priceValue = $(element).find('.card__price').text().trim();
        const price = `${priceCurrency} ${priceValue}`.trim();
        
        const locationText = $(element).find('.card__location').text().trim();
        
        const relativeLink = $(element).find('a').attr('href');
        const link = relativeLink ? `https://www.argenprop.com${relativeLink}` : '';
        
        const image = $(element).find('.card__photos img').attr('data-src') || 
                      $(element).find('.card__photos img').attr('src') || '';

        // Extract ID from link
        let id = '';
        if (relativeLink) {
            const match = relativeLink.match(/(\d+)$/);
            id = match ? `AP${match[1]}` : relativeLink;
        }

        if (title && link && priceValue) {
          results.push({
            source: 'Argenprop',
            id,
            title,
            price: price || 'Consultar',
            location: locationText,
            link,
            image,
          });
        }
      });

    } catch (error: any) {
      console.error(`Error scraping Argenprop for ${location}:`, error.message);
    }
  }

  return results;
};
