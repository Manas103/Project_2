import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { List, Binary, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function AlgorithmExplanation() {
  return (
    <section className="space-y-8" data-testid="section-algorithms">
      <div>
        <h2 className="text-3xl font-bold mb-2">How It Works</h2>
        <p className="text-muted-foreground">
          Understanding the two approaches to k-nearest neighbor search
        </p>
      </div>

      <Tabs defaultValue="balltree" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="balltree" data-testid="tab-balltree">
            <List className="w-4 h-4 mr-2" />
            Ball Tree
          </TabsTrigger>
          <TabsTrigger value="kdtree" data-testid="tab-kdtree">
            <Binary className="w-4 h-4 mr-2" />
            KD-Tree Spatial Index
          </TabsTrigger>
        </TabsList>

        <TabsContent value="balltree" className="space-y-6">
          <Card className="p-8">
            <div className="flex items-start gap-4 mb-6">
              <div className="p-3 bg-muted rounded-md">
                <List className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="text-2xl font-semibold mb-2">Ball Tree Approach</h3>
                <p className="text-muted-foreground">
                  Metric-based spatial indexing using hypersphere partitioning
                </p>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Badge variant="outline">Preprocessing</Badge>
                  Build the Tree
                </h4>
                <p className="text-muted-foreground mb-4">
                  Select a pivot point and partition cities into two groups based on distance to the pivot. Each node represents a ball (hypersphere) containing points within a radius.
                </p>
                <div className="bg-muted p-4 rounded-md font-mono text-sm">
                  <div className="text-muted-foreground">// Select pivot and partition:</div>
                  <div>pivot = selectPivot(points)</div>
                  <div>leftBall = points where distance &lt; median</div>
                  <div>rightBall = points where distance &gt; median</div>
                  <div>radius = max distance from pivot to any point in ball</div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Badge variant="outline">Query</Badge>
                  Prune with Ball Bounds
                </h4>
                <p className="text-muted-foreground mb-4">
                  Use the minimum distance from query to ball (distance to pivot - radius) to prune branches that can't contain closer neighbors than our current k best.
                </p>
                <div className="bg-muted p-4 rounded-md font-mono text-sm">
                  <div className="text-muted-foreground">// Pruning strategy:</div>
                  <div>minDist = max(0, distance(query, pivot) - ball.radius)</div>
                  <div>if (minDist &lt; currentKthBest)</div>
                  <div className="ml-4">explore(ball) // Can contain closer points</div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Badge variant="outline">Final Step</Badge>
                  Haversine Refinement
                </h4>
                <p className="text-muted-foreground">
                  All final distances are computed using the precise Haversine formula on the original lat/lon coordinates.
                </p>
              </div>

              <div className="border-t pt-6 mt-6">
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Time Complexity</div>
                    <div className="font-mono text-lg font-semibold">O(log N)</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Space Complexity</div>
                    <div className="font-mono text-lg font-semibold">O(N)</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Preprocessing</div>
                    <div className="font-mono text-lg font-semibold">O(N log N)</div>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="kdtree" className="space-y-6">
          <Card className="p-8">
            <div className="flex items-start gap-4 mb-6">
              <div className="p-3 bg-primary/10 rounded-md">
                <Binary className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="text-2xl font-semibold mb-2">KD-Tree Approach</h3>
                <p className="text-muted-foreground">
                  Intelligent spatial partitioning for fast neighbor search
                </p>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Badge variant="outline">Preprocessing</Badge>
                  Build the Tree
                </h4>
                <p className="text-muted-foreground mb-4">
                  Convert lat/lon to 3D unit-sphere coordinates (x, y, z) for meaningful Euclidean splits. Recursively partition the space by alternating dimensions.
                </p>
                <div className="bg-muted p-4 rounded-md font-mono text-sm space-y-1">
                  <div className="text-muted-foreground">// Convert to 3D coordinates:</div>
                  <div>x = cos(lat) * cos(lon)</div>
                  <div>y = cos(lat) * sin(lon)</div>
                  <div>z = sin(lat)</div>
                  <div className="mt-2 text-muted-foreground">// Build tree recursively:</div>
                  <div>median = findMedian(points, axis)</div>
                  <div>split(points, median, axis % 3)</div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Badge variant="outline">Query</Badge>
                  Best-First Search
                </h4>
                <p className="text-muted-foreground mb-4">
                  Navigate the tree using best-first search with backtracking. Prune branches that can't contain closer neighbors than our current k best.
                </p>
                <div className="bg-muted p-4 rounded-md font-mono text-sm space-y-1">
                  <div className="text-muted-foreground">// Priority queue for exploration:</div>
                  <div>if (distanceToPlane &lt; currentKthBest)</div>
                  <div className="ml-4">explore(otherBranch) // Backtrack</div>
                  <div className="text-muted-foreground mt-2">// Skip branches we know are too far</div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Badge variant="outline">Final Step</Badge>
                  Haversine Refinement
                </h4>
                <p className="text-muted-foreground">
                  All final distances are computed using the precise Haversine formula on the original lat/lon coordinates.
                </p>
              </div>

              <div className="border-t pt-6 mt-6">
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Time Complexity</div>
                    <div className="font-mono text-lg font-semibold">O(log N)</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Space Complexity</div>
                    <div className="font-mono text-lg font-semibold">O(N)</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Preprocessing</div>
                    <div className="font-mono text-lg font-semibold">O(N log N)</div>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      <Card className="p-8 bg-primary/5 border-primary/20">
        <div className="flex items-start gap-4">
          <CheckCircle2 className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
          <div>
            <h3 className="font-semibold text-lg mb-2">Key Implementation Details</h3>
            <ul className="space-y-2 text-muted-foreground">
              <li>✓ All core algorithms built from scratch (no spatial library drop-ins)</li>
              <li>✓ Custom max-heap implementation for k-NN candidate tracking</li>
              <li>✓ Haversine great-circle distance formula in double precision</li>
              <li>✓ 3D unit-sphere projection for KD-Tree spatial partitioning</li>
              <li>✓ Reproducible experiments with fixed random seeds</li>
            </ul>
          </div>
        </div>
      </Card>
    </section>
  );
}
