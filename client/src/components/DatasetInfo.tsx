import { Card } from "@/components/ui/card";
import { Database, MapPin, Globe, Layers } from "lucide-react";

export default function DatasetInfo() {
  return (
    <section className="space-y-8" data-testid="section-dataset">
      <div>
        <h2 className="text-3xl font-bold mb-2">Dataset Information</h2>
        <p className="text-muted-foreground">
          Comprehensive U.S. city data with reproducible generation
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="p-6 hover-elevate">
          <Database className="w-8 h-8 text-primary mb-4" />
          <div className="space-y-2">
            <div className="text-sm text-muted-foreground">Total Data Points</div>
            <div className="text-3xl font-bold font-mono">100,247</div>
            <div className="text-xs text-muted-foreground">Cities and locations</div>
          </div>
        </Card>

        <Card className="p-6 hover-elevate">
          <MapPin className="w-8 h-8 text-chart-2 mb-4" />
          <div className="space-y-2">
            <div className="text-sm text-muted-foreground">Source Cities</div>
            <div className="text-3xl font-bold font-mono">28,743</div>
            <div className="text-xs text-muted-foreground">From BRIDGES API</div>
          </div>
        </Card>

        <Card className="p-6 hover-elevate">
          <Globe className="w-8 h-8 text-chart-3 mb-4" />
          <div className="space-y-2">
            <div className="text-sm text-muted-foreground">Augmented Points</div>
            <div className="text-3xl font-bold font-mono">71,504</div>
            <div className="text-xs text-muted-foreground">Synthetic coordinates</div>
          </div>
        </Card>

        <Card className="p-6 hover-elevate">
          <Layers className="w-8 h-8 text-chart-4 mb-4" />
          <div className="space-y-2">
            <div className="text-sm text-muted-foreground">Data Fields</div>
            <div className="text-3xl font-bold font-mono">7</div>
            <div className="text-xs text-muted-foreground">Attributes per record</div>
          </div>
        </Card>
      </div>

      <Card className="p-8">
        <h3 className="text-xl font-semibold mb-6">Schema & Data Generation</h3>
        
        <div className="space-y-6">
          <div>
            <h4 className="font-semibold mb-3">Data Fields</h4>
            <div className="bg-muted p-4 rounded-md font-mono text-sm space-y-1">
              <div><span className="text-primary">name:</span> string <span className="text-muted-foreground">// City or location name</span></div>
              <div><span className="text-primary">state:</span> string <span className="text-muted-foreground">// Two-letter state code</span></div>
              <div><span className="text-primary">lat:</span> float64 <span className="text-muted-foreground">// Latitude (-90 to 90)</span></div>
              <div><span className="text-primary">lon:</span> float64 <span className="text-muted-foreground">// Longitude (-180 to 180)</span></div>
              <div><span className="text-primary">population:</span> integer <span className="text-muted-foreground">// City population</span></div>
              <div><span className="text-primary">elevation:</span> float64 <span className="text-muted-foreground">// Meters above sea level</span></div>
              <div><span className="text-primary">is_synthetic:</span> boolean <span className="text-muted-foreground">// True if augmented</span></div>
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-3">Augmentation Strategy</h4>
            <p className="text-muted-foreground mb-4">
              To reach 100,000+ data points from the ~29,000 BRIDGES cities, we use controlled jittering proportional to population density:
            </p>
            <ul className="space-y-2 text-sm text-muted-foreground ml-4">
              <li>• High-population cities (100k+) generate 3-5 nearby synthetic points</li>
              <li>• Medium cities (10k-100k) generate 1-3 synthetic points</li>
              <li>• Small cities (&lt;10k) generate 0-1 synthetic points</li>
              <li>• Jitter distance: 0.01° - 0.1° based on population (≈1-10km)</li>
              <li>• Fixed random seed ensures reproducibility</li>
            </ul>
          </div>

          <div className="border-t pt-6">
            <h4 className="font-semibold mb-3">Data Source</h4>
            <div className="flex items-start gap-3">
              <div className="p-2 bg-primary/10 rounded">
                <Database className="w-5 h-5 text-primary" />
              </div>
              <div>
                <div className="font-semibold">BRIDGES U.S. Cities API</div>
                <a
                  href="https://bridgesdata.herokuapp.com/api/us_cities"
                  className="text-sm text-primary hover:underline"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="link-api-source"
                >
                  https://bridgesdata.herokuapp.com/api/us_cities
                </a>
                <p className="text-sm text-muted-foreground mt-2">
                  Base dataset with city names, coordinates, population, and elevation data
                </p>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </section>
  );
}
