import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { MapPin, Navigation } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

interface SearchPanelProps {
  onSearch: (params: {
    type: "city" | "coords";
    city?: string;
    lat?: number;
    lon?: number;
    k: number;
  }) => void;
}

export default function SearchPanel({ onSearch }: SearchPanelProps) {
  const [searchType, setSearchType] = useState<"city" | "coords">("city");
  const [cityName, setCityName] = useState("");
  const [cityQuery, setCityQuery] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [k, setK] = useState([5]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setCityQuery(cityName);
    }, 300);
    return () => clearTimeout(timer);
  }, [cityName]);

  const { data: suggestions = [] } = useQuery<any[]>({
    queryKey: ["/api/cities/search", cityQuery],
    enabled: cityQuery.length >= 2 && showSuggestions,
  });

  const handleSearch = () => {
    if (searchType === "city" && cityName) {
      onSearch({ type: "city", city: cityName, k: k[0] });
      console.log("Search triggered:", { type: "city", city: cityName, k: k[0] });
    } else if (searchType === "coords" && latitude && longitude) {
      onSearch({
        type: "coords",
        lat: parseFloat(latitude),
        lon: parseFloat(longitude),
        k: k[0],
      });
      console.log("Search triggered:", {
        type: "coords",
        lat: parseFloat(latitude),
        lon: parseFloat(longitude),
        k: k[0],
      });
    }
  };

  return (
    <Card className="p-8" data-testid="card-search-panel">
      <h2 className="text-3xl font-semibold mb-6">Find Nearest Cities</h2>

      <Tabs value={searchType} onValueChange={(v) => setSearchType(v as "city" | "coords")}>
        <TabsList className="grid w-full grid-cols-2 mb-6" data-testid="tabs-search-type">
          <TabsTrigger value="city" data-testid="tab-city">
            <MapPin className="w-4 h-4 mr-2" />
            City Name
          </TabsTrigger>
          <TabsTrigger value="coords" data-testid="tab-coords">
            <Navigation className="w-4 h-4 mr-2" />
            Coordinates
          </TabsTrigger>
        </TabsList>

        <TabsContent value="city" className="space-y-6">
          <div className="space-y-2 relative">
            <Label htmlFor="city-input">City Name</Label>
            <Input
              id="city-input"
              placeholder="e.g., Los Angeles"
              value={cityName}
              onChange={(e) => {
                setCityName(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
              className="text-base"
              data-testid="input-city-name"
            />
            {showSuggestions && suggestions.length > 0 && (
              <Card className="absolute top-full left-0 right-0 mt-1 z-50 max-h-60 overflow-y-auto">
                {suggestions.map((city: any, index: number) => (
                  <button
                    key={index}
                    className="w-full text-left px-4 py-2 hover-elevate transition-colors border-b last:border-b-0"
                    onClick={() => {
                      setCityName(city.name);
                      setShowSuggestions(false);
                    }}
                    data-testid={`suggestion-${index}`}
                  >
                    <div className="font-medium">{city.name}, {city.state}</div>
                    <div className="text-sm text-muted-foreground">
                      Population: {city.population.toLocaleString()}
                    </div>
                  </button>
                ))}
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="coords" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="lat-input">Latitude</Label>
              <Input
                id="lat-input"
                type="number"
                placeholder="e.g., 34.0522"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                className="font-mono text-base"
                data-testid="input-latitude"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lon-input">Longitude</Label>
              <Input
                id="lon-input"
                type="number"
                placeholder="e.g., -118.2437"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                className="font-mono text-base"
                data-testid="input-longitude"
              />
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <div className="space-y-4 mt-6">
        <div className="flex items-center justify-between">
          <Label>Number of nearest cities (k)</Label>
          <span className="text-2xl font-semibold font-mono" data-testid="text-k-value">
            {k[0]}
          </span>
        </div>
        <Slider
          value={k}
          onValueChange={setK}
          min={1}
          max={50}
          step={1}
          className="w-full"
          data-testid="slider-k-value"
        />
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>1</span>
          <span>50</span>
        </div>
      </div>

      <Button
        onClick={handleSearch}
        className="w-full mt-6"
        size="lg"
        data-testid="button-search"
      >
        Find Nearest Cities
      </Button>
    </Card>
  );
}
