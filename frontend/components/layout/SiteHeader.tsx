'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="bg-white border-b">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-4">
            <Link href="/" className="text-lg font-bold text-gray-900">Startup Benefits</Link>
            <nav className="hidden md:flex items-center space-x-3 text-sm text-gray-600">
              <Link href="/deals" className="hover:text-primary-600">Deals</Link>
              <Link href="/dashboard" className="hover:text-primary-600">Dashboard</Link>
            </nav>
          </div>

          <div className="flex items-center space-x-3">
            <div className="hidden md:flex items-center space-x-2">
              <Link href="/auth/login">
                <Button variant="outline" size="sm">Sign in</Button>
              </Link>
              <Link href="/auth/register">
                <Button size="sm">Get Started</Button>
              </Link>
            </div>

            <button
              aria-label="menu"
              className="md:hidden inline-flex items-center justify-center p-2 rounded-md text-gray-600 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
              onClick={() => setOpen(!open)}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-white border-t">
          <div className="px-4 pt-3 pb-4 space-y-2">
            <Link href="/deals" className="block text-gray-700 px-2 py-2 rounded hover:bg-gray-50">Deals</Link>
            <Link href="/dashboard" className="block text-gray-700 px-2 py-2 rounded hover:bg-gray-50">Dashboard</Link>
            <div className="pt-2 border-t mt-2">
              <Link href="/auth/login" className="block px-2 py-2"><span className="text-sm text-gray-600">Sign in</span></Link>
              <Link href="/auth/register" className="block px-2 py-2"><span className="text-sm text-gray-900 font-medium">Get Started</span></Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
