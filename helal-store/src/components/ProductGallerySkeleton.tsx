'use client';

import Navbar from './Navbar';

export default function ProductGallerySkeleton() {
  return (
    <div className="min-h-screen bg-helal-primary text-helal-text">
      <Navbar />
      
      {/* Hero Skeleton */}
      <section className="relative pt-24 pb-16 bg-gradient-to-br from-helal-secondary via-helal-primary to-helal-secondary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="h-12 md:h-16 bg-helal-secondary/50 rounded-lg w-3/4 mx-auto mb-4 animate-pulse" />
            <div className="h-6 bg-helal-secondary/50 rounded-lg w-1/2 mx-auto mb-8 animate-pulse" />
            <div className="h-4 bg-helal-secondary/50 rounded-lg w-32 mx-auto animate-pulse" />
          </div>
        </div>
      </section>

      {/* Search Bar Skeleton */}
      <section className="sticky top-16 z-30 bg-helal-primary/95 backdrop-blur-md border-b border-helal-secondary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="h-12 bg-helal-secondary/50 rounded-lg w-full md:w-96 animate-pulse" />
            <div className="flex items-center gap-3 w-full md:w-auto">
              <div className="h-12 w-24 bg-helal-secondary/50 rounded-lg animate-pulse" />
              <div className="h-12 flex-1 md:w-48 bg-helal-secondary/50 rounded-lg animate-pulse" />
            </div>
          </div>
        </div>
      </section>

      {/* Products Grid Skeleton */}
      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="bg-helal-secondary rounded-xl overflow-hidden shadow-lg">
              {/* Image Skeleton */}
              <div className="aspect-square bg-helal-secondary/50 animate-pulse" />
              
              {/* Content Skeleton */}
              <div className="p-5 space-y-3">
                <div className="h-6 bg-helal-secondary/50 rounded animate-pulse" />
                <div className="h-4 bg-helal-secondary/50 rounded w-3/4 animate-pulse" />
                <div className="flex items-center justify-between">
                  <div className="h-8 bg-helal-secondary/50 rounded w-24 animate-pulse" />
                  <div className="h-4 bg-helal-secondary/50 rounded w-16 animate-pulse" />
                </div>
                <div className="h-12 bg-helal-secondary/50 rounded animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
