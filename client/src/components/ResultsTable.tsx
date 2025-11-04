import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export interface CityResult {
  rank: number;
  city: string;
  state: string;
  distanceKm: number;
  distanceMi: number;
  population: number;
  lat: number;
  lon: number;
}

interface ResultsTableProps {
  results: CityResult[];
  loading?: boolean;
}

export default function ResultsTable({ results, loading }: ResultsTableProps) {
  if (loading) {
    return (
      <Card className="p-8">
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-12 bg-muted animate-pulse rounded" />
          ))}
        </div>
      </Card>
    );
  }

  if (results.length === 0) {
    return (
      <Card className="p-8 text-center">
        <p className="text-muted-foreground">
          Enter a location above to find the nearest cities
        </p>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden" data-testid="card-results">
      <div className="p-6 border-b">
        <h2 className="text-2xl font-semibold">Nearest Cities</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Showing {results.length} result{results.length !== 1 ? "s" : ""}
        </p>
      </div>
      
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16">Rank</TableHead>
              <TableHead>City</TableHead>
              <TableHead>State</TableHead>
              <TableHead>Distance</TableHead>
              <TableHead className="text-right">Population</TableHead>
              <TableHead>Coordinates</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {results.map((result) => (
              <TableRow key={result.rank} data-testid={`row-result-${result.rank}`}>
                <TableCell className="font-medium">
                  {result.rank === 1 ? (
                    <Badge variant="default" data-testid={`badge-rank-${result.rank}`}>
                      #{result.rank}
                    </Badge>
                  ) : (
                    <span className="text-muted-foreground">#{result.rank}</span>
                  )}
                </TableCell>
                <TableCell className="font-semibold" data-testid={`text-city-${result.rank}`}>
                  {result.city}
                </TableCell>
                <TableCell data-testid={`text-state-${result.rank}`}>{result.state}</TableCell>
                <TableCell>
                  <div className="flex flex-col gap-1">
                    <span className="font-mono text-sm" data-testid={`text-distance-km-${result.rank}`}>
                      {result.distanceKm.toFixed(2)} km
                    </span>
                    <span className="font-mono text-xs text-muted-foreground" data-testid={`text-distance-mi-${result.rank}`}>
                      {result.distanceMi.toFixed(2)} mi
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-right font-mono text-sm" data-testid={`text-population-${result.rank}`}>
                  {result.population.toLocaleString()}
                </TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">
                  {result.lat.toFixed(4)}, {result.lon.toFixed(4)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
