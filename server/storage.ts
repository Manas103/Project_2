import type { City } from "@shared/schema";
import { loadDataset } from "./data/dataGenerator";
import { initializePythonService } from "./pythonApi";

export interface IStorage {
  getCities(): Promise<City[]>;
  findCityByName(name: string): Promise<City | undefined>;
}

export class MemStorage implements IStorage {
  private cities: City[] = [];
  private initialized: boolean = false;

  async initialize(): Promise<void> {
    if (this.initialized) return;

    console.log("Initializing dataset...");
    this.cities = await loadDataset();

    console.log("Initializing Python algorithms service...");
    await initializePythonService(this.cities);
    console.log("Python algorithms service initialized");

    this.initialized = true;
  }

  async getCities(): Promise<City[]> {
    if (!this.initialized) await this.initialize();
    return this.cities;
  }

  async findCityByName(name: string): Promise<City | undefined> {
    if (!this.initialized) await this.initialize();
    
    const searchTerm = name.toLowerCase().trim();
    return this.cities.find(
      (city) =>
        !city.isSynthetic &&
        (city.name.toLowerCase() === searchTerm ||
          city.name.toLowerCase().includes(searchTerm))
    );
  }
}

export const storage = new MemStorage();
