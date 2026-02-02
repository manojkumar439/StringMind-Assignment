'use client';

import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="py-20">
        <div className="max-w-3xl">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Power Your Startup with Exclusive SaaS Deals
          </h1>
          
          <p className="text-xl text-gray-600 mb-8 leading-relaxed">
            Get access to premium software at startup-friendly prices. We've partnered with the best SaaS companies to bring you deals you won't find anywhere else.
          </p>
          
          <div className="flex gap-4 flex-wrap">
            <Link href="/deals" className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium">
              Browse Deals
            </Link>
            <Link href="/auth/register" className="px-6 py-3 bg-white text-gray-900 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition font-medium">
              Get Started Free
            </Link>
          </div>

          {/* Trust Indicators */}
          <div className="flex gap-8 mt-12 text-sm text-gray-600">
            <div>✓ Secure & Verified</div>
            <div>⚡ Instant Access</div>
            <div>💰 Save 50-90%</div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50 px-8 rounded-2xl">
        <h2 className="text-3xl font-bold text-gray-900 mb-12">Why Startups Love Our Platform</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Verified Partners</h3>
            <p className="text-gray-600">All our partners are vetted and trusted by the startup community.</p>
          </div>
          
          <div className="bg-white p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Instant Access</h3>
            <p className="text-gray-600">Get your deals instantly after verification. No waiting required.</p>
          </div>
          
          <div className="bg-white p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Community Benefits</h3>
            <p className="text-gray-600">Exclusive deals that grow as our community grows.</p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Ready to Save on Essential Tools?</h2>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Join thousands of startups already saving on the tools they need to grow.
        </p>
        <div className="flex gap-4 justify-center flex-wrap">
          <Link href="/auth/register" className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium">
            Get Started Free
          </Link>
          <Link href="/deals" className="px-8 py-3 bg-white text-gray-900 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition font-medium">
            Browse All Deals
          </Link>
        </div>
      </section>
    </div>
  );
}