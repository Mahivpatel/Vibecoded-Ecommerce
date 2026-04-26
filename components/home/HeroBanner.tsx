import Link from 'next/link';

export function HeroBanner() {
  return (
    <section className="relative w-full h-[600px] sm:h-[700px] flex items-center justify-center overflow-hidden rounded-3xl mt-6">
      {/* Background Image & Overlay */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1587202372545-5d9e56360c77?w=1600&q=80')" }}
      />
      <div className="absolute inset-0 z-10 bg-gradient-to-r from-black/80 via-black/50 to-transparent" />

      {/* Content */}
      <div className="relative z-20 w-full max-w-7xl mx-auto px-6 sm:px-12 flex flex-col items-start justify-center h-full">
        <span className="inline-block py-1 px-3 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white text-sm font-medium tracking-wide mb-6 animate-fade-in-up">
          Next-Gen Performance
        </span>
        <h1 className="text-5xl sm:text-7xl font-extrabold text-white leading-tight mb-6 max-w-2xl drop-shadow-lg tracking-tight">
          Build Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-emerald-200">Ultimate</span> Setup
        </h1>
        <p className="text-lg sm:text-xl text-gray-200 mb-10 max-w-xl font-light leading-relaxed drop-shadow-md">
          Discover the latest PC components, high-performance laptops, and premium gear to elevate your gaming and productivity.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <Link 
            href="/products" 
            className="group relative inline-flex items-center justify-center px-8 py-4 text-base font-bold text-black transition-all duration-300 bg-white rounded-full hover:bg-gray-100 hover:scale-105 overflow-hidden shadow-[0_0_40px_rgba(255,255,255,0.3)] hover:shadow-[0_0_60px_rgba(255,255,255,0.5)]"
          >
            <span className="relative z-10 flex items-center gap-2">
              Shop Now
              <svg className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </span>
          </Link>
          <Link 
            href="/products?category=sale" 
            className="inline-flex items-center justify-center px-8 py-4 text-base font-medium text-white transition-all duration-300 border border-white/30 bg-black/20 backdrop-blur-sm rounded-full hover:bg-white/10 hover:border-white/60"
          >
            View Offers
          </Link>
        </div>
      </div>
    </section>
  );
}
