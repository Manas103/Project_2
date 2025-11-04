import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { searchRequestSchema, type SearchResult, type City } from "@shared/schema";
import { callPythonApi } from "./pythonApi";

export async function registerRoutes(app: Express): Promise<Server> {
  await storage.initialize();

  app.post("/api/search", async (req, res) => {
    try {
      const searchRequest = searchRequestSchema.parse(req.body);
      
      if (searchRequest.type === "city") {
        const city = await storage.findCityByName(searchRequest.city);
        if (!city) {
          return res.status(404).json({ error: "City not found" });
        }
      }

      const result = await callPythonApi("/api/search", "POST", searchRequest);
      res.json(result);
    } catch (error: any) {
      console.error("Search error:", error);
      res.status(400).json({ error: error.message });
    }
  });

  app.get("/api/cities/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query || query.length < 2) {
        return res.json([]);
      }

      const cities = await storage.getCities();
      const searchTerm = query.toLowerCase();

      const matches = cities
        .filter(
          (city) =>
            !city.isSynthetic && city.name.toLowerCase().includes(searchTerm)
        )
        .slice(0, 10)
        .map((city) => ({
          name: city.name,
          state: city.state,
          population: city.population,
        }));

      res.json(matches);
    } catch (error: any) {
      console.error("Autocomplete error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/benchmarks", async (req, res) => {
    try {
      const result = await callPythonApi("/api/benchmarks", "GET");
      res.json(result);
    } catch (error: any) {
      console.error("Benchmark error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/dataset/stats", async (req, res) => {
    try {
      const cities = await storage.getCities();
      const baseCities = cities.filter((c) => !c.isSynthetic);
      const syntheticCities = cities.filter((c) => c.isSynthetic);

      res.json({
        total: cities.length,
        base: baseCities.length,
        synthetic: syntheticCities.length,
      });
    } catch (error: any) {
      console.error("Stats error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
