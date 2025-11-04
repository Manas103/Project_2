import { Card } from "@/components/ui/card";

export default function Footer() {
  return (
    <footer className="mt-20 border-t bg-muted/30">
      <div className="container px-6 py-12">
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <Card className="p-6">
            <h3 className="font-semibold mb-3">Team CitiTeam</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Carlos Salcedo - KD-Tree & GUI Development</li>
              <li>Joseph Reilly - Ball Tree k-NN & Documentation</li>
              <li>Manas Vudugula - Data Pipeline & Haversine Formula</li>
            </ul>
          </Card>
          
          <Card className="p-6">
            <h3 className="font-semibold mb-3">Data & References</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <a
                  href="https://bridgesdata.herokuapp.com/api/us_cities"
                  className="hover:text-primary transition-colors"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="link-bridges-api"
                >
                  BRIDGES U.S. Cities API
                </a>
              </li>
              <li>Dataset: 100,000+ U.S. city coordinates</li>
              <li>Algorithms: Ball Tree, KD-Tree spatial index</li>
            </ul>
          </Card>
        </div>
        
        <div className="text-center mt-8 text-sm text-muted-foreground">
          <p>COP3530 Project 2 - Fall 2025</p>
        </div>
      </div>
    </footer>
  );
}
