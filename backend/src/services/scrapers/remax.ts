import axios from 'axios';

interface RemaxProperty {
  id: number;
  slug: string;
  price: number;
  currencySymbol: string;
  address: string;
  location: {
    city: string;
    state: string;
  };
  photos: { url: string }[];
  description: string;
  propertyType: { value: string };
}

interface ScrapedHouse {
  source: 'RE/MAX';
  id: string;
  title: string;
  price: string;
  location: string;
  link: string;
  image: string;
}

export const searchRemax = async (locations: string[] = ['olivos', 'martinez']): Promise<ScrapedHouse[]> => {
  const results: ScrapedHouse[] = [];
  
  // RE/MAX API expects a "landingPath" or specific filters.
  // We'll try to use the landingPath approach first as it's what we found in the HTML
  for (const location of locations) {
    try {
      const cleanLoc = location.toLowerCase().trim().replace(/ /g, '-');
      // The API endpoint we found:
      const url = `https://api-ar.redremax.com/remaxweb-ar/api/listings/findAllWithEntrepreneurships`;
      
      console.log(`Fetching RE/MAX API for ${location}...`);
      
      const response = await axios.get(url, {
        params: {
          page: 0,
          pageSize: 24,
          sort: '-createdAt',
          'in:operationId': 1, // Sale
          'in:propertyTypeId': 9, // Casa (found in debug HTML)
          // For amenities, it's harder via API if we don't know the IDs.
          // We'll search for the location and filter "jardin" and "pileta" in the title/description if needed,
          // or rely on the fact that most houses in these areas have them if the landingPath is specific.
          landingPath: `casas-en-venta-en-${cleanLoc}`
        },
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
          'Accept': 'application/json',
          'Origin': 'https://www.remax.com.ar',
          'Referer': 'https://www.remax.com.ar/'
        }
      });

      if (response.data && response.data.data && response.data.data.data) {
        const properties: RemaxProperty[] = response.data.data.data;
        
        properties.forEach(prop => {
          // Additional client-side filtering for jardin/pileta to be sure
          const desc = (prop.description || '').toLowerCase();
          const title = (prop.address || '').toLowerCase();
          
          if (desc.includes('jardin') || desc.includes('pileta') || desc.includes('piscina') || 
              title.includes('jardin') || title.includes('pileta')) {
            
            results.push({
              source: 'RE/MAX',
              id: `RX${prop.id}`,
              title: prop.address || `Casa en ${prop.location.city}`,
              price: `${prop.currencySymbol} ${prop.price.toLocaleString('es-AR')}`,
              location: `${prop.location.city}, ${prop.location.state}`,
              link: `https://www.remax.com.ar/listings/${prop.slug}`,
              image: prop.photos && prop.photos.length > 0 ? prop.photos[0].url : ''
            });
          }
        });
      }

    } catch (error: any) {
      console.error(`Error fetching RE/MAX for ${location}:`, error.message);
    }
  }

  return results;
};
