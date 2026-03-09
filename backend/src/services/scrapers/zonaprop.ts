import axios from 'axios';
import * as cheerio from 'cheerio';

interface ScrapedHouse {
  source: 'Zonaprop';
  id: string;
  title: string;
  price: string;
  location: string;
  link: string;
  image: string;
}

const DEFAULT_LOCATIONS = ['olivos', 'martinez'];

export const searchZonaprop = async (locations: string[] = DEFAULT_LOCATIONS): Promise<ScrapedHouse[]> => {
  const results: ScrapedHouse[] = [];
  const targetLocations = locations.length > 0 ? locations : DEFAULT_LOCATIONS;

  for (const location of targetLocations) {
    try {
      const url = `https://www.zonaprop.com.ar/casas-jardin-pileta-venta-${location}.html`;
      console.log(`Scraping Zonaprop: ${url}`);

      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'es-ES,es;q=0.8,en-US;q=0.5,en;q=0.3',
          'Cache-Control': 'max-age=0',
        }
      });

      const $ = cheerio.load(response.data);

      // Zonaprop uses data-qa="posting-card" or similar
      // The structure as of recent times:
      $('[data-qa="posting CARD"]').each((_, element) => {
        const title = $(element).find('[data-qa="POSTING_CARD_DESCRIPTION"]').text().trim();
        const price = $(element).find('[data-qa="POSTING_CARD_PRICE"]').text().trim();
        const locationText = $(element).find('[data-qa="POSTING_CARD_LOCATION"]').text().trim();
        const relativeLink = $(element).attr('data-to-posting');
        const link = relativeLink ? `https://www.zonaprop.com.ar${relativeLink}` : '';
        
        // Images are often lazy loaded or in a slider
        const image = $(element).find('img').first().attr('src') || '';

        let id = '';
        if (relativeLink) {
            const match = relativeLink.match(/(\d+)\.html/);
            id = match ? `ZP${match[1]}` : relativeLink;
        }

        if (title && link) {
          results.push({
            source: 'Zonaprop',
            id,
            title,
            price,
            location: locationText,
            link,
            image,
          });
        }
      });

    } catch (error: any) {
      console.error(`Error scraping Zonaprop for ${location}:`, error.message);
      // Zonaprop often blocks simple axios requests with 403 (Cloudflare)
    }
  }

  return results;
};
