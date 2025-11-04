import type { City } from "@shared/schema";

class SeededRandom {
  private seed: number;

  constructor(seed: number) {
    this.seed = seed;
  }

  next(): number {
    this.seed = (this.seed * 1664525 + 1013904223) % 4294967296;
    return this.seed / 4294967296;
  }

  nextRange(min: number, max: number): number {
    return min + this.next() * (max - min);
  }
}

export async function fetchBridgesCities(): Promise<City[]> {
  try {
    const response = await fetch("https://bridgesdata.herokuapp.com/api/us_cities");
    const rawData = await response.json();
    
    const data = Array.isArray(rawData) ? rawData : (rawData.data || []);

    return data.map((city: any, index: number) => ({
      id: index,
      name: city.city,
      state: city.state,
      lat: parseFloat(city.lat),
      lon: parseFloat(city.lon),
      population: parseInt(city.population) || 0,
      elevation: parseFloat(city.elevation) || 0,
      isSynthetic: false,
    }));
  } catch (error) {
    console.error("Failed to fetch BRIDGES cities:", error);
    throw error;
  }
}

export function augmentDataset(baseCities: City[], targetSize: number = 100000, seed: number = 42): City[] {
  const rng = new SeededRandom(seed);
  const result: City[] = [...baseCities];
  let nextId = baseCities.length;

  const sortedCities = [...baseCities].sort((a, b) => b.population - a.population);

  while (result.length < targetSize) {
    for (const city of sortedCities) {
      if (result.length >= targetSize) break;

      let syntheticCount = 0;
      if (city.population >= 100000) {
        syntheticCount = Math.floor(rng.nextRange(3, 6));
      } else if (city.population >= 10000) {
        syntheticCount = Math.floor(rng.nextRange(1, 4));
      } else {
        syntheticCount = rng.next() < 0.3 ? 1 : 0;
      }

      for (let i = 0; i < syntheticCount && result.length < targetSize; i++) {
        const jitterRange = city.population >= 100000 ? 0.05 : 0.1;

        const syntheticCity: City = {
          id: nextId++,
          name: `${city.name} (Area ${i + 1})`,
          state: city.state,
          lat: city.lat + rng.nextRange(-jitterRange, jitterRange),
          lon: city.lon + rng.nextRange(-jitterRange, jitterRange),
          population: Math.floor(city.population * rng.nextRange(0.1, 0.3)),
          elevation: city.elevation + rng.nextRange(-50, 50),
          isSynthetic: true,
        };

        result.push(syntheticCity);
      }
    }
  }

  return result;
}

export async function loadDataset(): Promise<City[]> {
  console.log("Fetching BRIDGES U.S. Cities data...");
  const baseCities = await fetchBridgesCities();
  console.log(`Fetched ${baseCities.length} base cities from BRIDGES API`);

  console.log("Augmenting dataset to 100,000+ points...");
  const fullDataset = augmentDataset(baseCities, 100000, 42);
  console.log(`Dataset augmented to ${fullDataset.length} total points`);
  console.log(`- Base cities: ${baseCities.length}`);
  console.log(`- Synthetic points: ${fullDataset.length - baseCities.length}`);

  return fullDataset;
}
