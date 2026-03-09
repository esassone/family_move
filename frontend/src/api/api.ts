export interface School {
    name: string;
    lat: number;
    lon: number;
    distance?: number;
}

export interface SchoolResponse {
    coords: { lat: number; lon: number };
    schools: School[];
}

export const getSchools = async (address: string): Promise<SchoolResponse> => {
    const response = await fetch(`${API_URL}/schools?address=${encodeURIComponent(address)}`);
    if (!response.ok) {
        throw new Error('Failed to fetch schools');
    }
    return response.json();
};

export interface House {
// ...
  id?: string | number;
  source?: string;
  title?: string;
  address?: string; // used for title if title missing
  price?: string;
  location?: string;
  link?: string;
  url?: string; // alias for link
  image?: string;
  image_url?: string; // alias for image
  features?: string;
  notes?: string;
}

const API_URL = 'http://localhost:3001/api';

export const searchHouses = async (maxPrice?: number, locations: string[] = [], sites: string[] = []): Promise<House[]> => {
  const url = new URL(`${API_URL}/search`);
  if (maxPrice) {
    url.searchParams.append('maxPrice', maxPrice.toString());
  }
  if (locations.length > 0) {
    url.searchParams.append('locations', locations.join(','));
  }
  if (sites.length > 0) {
    url.searchParams.append('sites', sites.join(','));
  }
  
  const response = await fetch(url.toString());
  if (!response.ok) {
    throw new Error('Failed to fetch search results');
  }
  return response.json();
};

export const getSavedHouses = async (): Promise<House[]> => {
  const response = await fetch(`${API_URL}/houses`);
  if (!response.ok) {
    throw new Error('Failed to fetch saved houses');
  }
  return response.json();
};

export const saveHouse = async (house: House): Promise<House> => {
  // Map scraped house to saved house format
  const payload = {
    url: house.link || house.url,
    address: house.title || house.address,
    price: house.price,
    image_url: house.image || house.image_url,
    features: [], // default empty for now
    notes: house.notes || ''
  };

  const response = await fetch(`${API_URL}/houses`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
      if (response.status === 409) {
          throw new Error('House already saved');
      }
    throw new Error('Failed to save house');
  }
  return response.json();
};

export const deleteHouse = async (id: number | string): Promise<void> => {
  const response = await fetch(`${API_URL}/houses/${id}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error('Failed to delete house');
  }
};
