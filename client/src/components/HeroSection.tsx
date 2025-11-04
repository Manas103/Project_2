import { ArrowDown } from "lucide-react";

export default function HeroSection() {
  const scrollToSearch = () => {
    document.getElementById("search-section")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative h-[70vh] min-h-[500px] flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/90 to-purple-600" />
      
      <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
        <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
          What's Near Me?
        </h1>
        <p className="text-xl md:text-2xl text-white/95 mb-4">
          Efficiently find the k-nearest U.S. cities using advanced spatial indexing
        </p>
        <p className="text-lg text-white/90 mb-8">
          Compare Ball Tree vs. KD-Tree performance on 100,000+ data points
        </p>
        
        <button
          onClick={scrollToSearch}
          className="inline-flex items-center gap-2 px-8 py-4 bg-white text-primary font-semibold rounded-md hover-elevate active-elevate-2 transition-transform"
          data-testid="button-scroll-search"
        >
          Try It Now
          <ArrowDown className="w-5 h-5" />
        </button>
      </div>
      
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
        <ArrowDown className="w-6 h-6 text-white/70" />
      </div>
    </section>
  );
}
