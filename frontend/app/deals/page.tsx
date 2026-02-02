'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Lock, CheckCircle, Clock, TrendingUp, DollarSign, Calendar } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import { dealsAPI } from '@/lib/api';
import { Deal } from '@/lib/types';

const categories = [
  { value: '', label: 'All Categories' },
  { value: 'cloud', label: 'Cloud Services' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'analytics', label: 'Analytics' },
  { value: 'productivity', label: 'Productivity' },
  { value: 'development', label: 'Development' },
  { value: 'other', label: 'Other' },
];

const DealCard = ({ deal, onClaim }: { deal: Deal; onClaim: (dealId: string) => void }) => {
  const getDiscountText = () => {
    switch (deal.discountType) {
      case 'percentage':
        return `${deal.discountValue}% off`;
      case 'fixed':
        return `$${deal.discountValue} off`;
      case 'free-tier':
        return 'Free Tier';
      case 'credits':
        return `$${deal.discountValue} credits`;
      default:
        return '';
    }
  };

  const getEligibilityText = () => {
    if (deal.eligibilityRequirements.length === 0) return 'Open to all startups';
    return deal.eligibilityRequirements[0];
  };

  return (
    <motion.div
      className="group"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="h-full hover:shadow-lg transition-all duration-300 border-gray-200 group-hover:border-primary-200">
        <CardHeader className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-primary-600 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle className="text-lg">{deal.title}</CardTitle>
                <CardDescription className="flex items-center space-x-2">
                  <span>{deal.partnerName}</span>
                  <Badge variant="secondary" className="text-xs">
                    {deal.category}
                  </Badge>
                </CardDescription>
              </div>
            </div>
            {deal.isLocked && (
              <div className="flex items-center space-x-1 text-orange-600">
                <Lock className="h-4 w-4" />
                <span className="text-sm font-medium">Locked</span>
              </div>
            )}
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <p className="text-gray-600 text-sm leading-relaxed">{deal.description}</p>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4 text-sm text-gray-500">
              <div className="flex items-center space-x-1">
                <DollarSign className="h-4 w-4" />
                <span>{getDiscountText()}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Calendar className="h-4 w-4" />
                <span>
                  {new Date(deal.startDate).toLocaleDateString()} - {new Date(deal.endDate).toLocaleDateString()}
                </span>
              </div>
            </div>
            
            <div className="text-right">
              <div className="text-sm text-gray-500">Eligibility</div>
              <div className="text-xs text-gray-400">{getEligibilityText()}</div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center space-x-2">
              {deal.verificationRequired && (
                <Badge variant="outline" className="text-xs">
                  Verification Required
                </Badge>
              )}
              <Badge variant="outline" className="text-xs">
                {deal.currentClaims}/{deal.claimLimit || 'Unlimited'} claimed
              </Badge>
            </div>
            
            <div className="flex space-x-2">
              <Button 
                variant={deal.isLocked ? "outline" : "default"}
                size="sm"
                onClick={() => onClaim(deal.id)}
                disabled={deal.isLocked}
                className="transition-all duration-200"
              >
                {deal.isLocked ? (
                  <>
                    <Lock className="h-4 w-4 mr-2" />
                    Verify to Claim
                  </>
                ) : (
                  'Claim Deal'
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

const Filters = ({ filters, onFilterChange }: { 
  filters: any; 
  onFilterChange: (key: string, value: any) => void; 
}) => {
  return (
    <Card className="mb-6">
      <CardContent className="pt-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search deals..."
                value={filters.search || ''}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => onFilterChange('search', e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Category</label>
            <Select
              value={filters.category || ''}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => onFilterChange('category', e.target.value)}
            >
              {categories.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </Select>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Access Level</label>
            <Select
              value={filters.isLocked || ''}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => onFilterChange('isLocked', e.target.value)}
            >
              <option value="">All Deals</option>
              <option value="false">Public</option>
              <option value="true">Locked</option>
            </Select>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Sort</label>
            <Select
              value={filters.sort || 'newest'}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => onFilterChange('sort', e.target.value)}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="popular">Most Popular</option>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};


export default function DealsPage() {
  const [filters, setFilters] = useState({
    category: '',
    isLocked: '',
    search: '',
    page: 1,
    limit: 12,
    sort: 'newest',
  });

  const { data, isLoading, error } = useQuery({
    queryKey: ['deals', filters],
    queryFn: () => {
      const params: any = { ...filters };
      if (params.isLocked === '') delete params.isLocked;
      else if (params.isLocked === 'true') params.isLocked = true;
      else if (params.isLocked === 'false') params.isLocked = false;
      return dealsAPI.getAll(params);
    },
  });

  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
  };

  const handleClaim = (dealId: string) => {
    // Handle claim logic
    console.log('Claiming deal:', dealId);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="spinner mx-auto h-8 w-8 mb-4"></div>
          <p className="text-gray-600">Loading deals...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 mb-4">Error loading deals</div>
          <Button onClick={() => window.location.reload()}>Try Again</Button>
        </div>
      </div>
    );
  }

  const deals = Array.isArray(data?.data?.deals) ? data!.data.deals : Array.isArray(data?.data) ? data.data : [];
  const total = data?.data?.pagination?.totalDeals || 0;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Startup Deals</h1>
        <p className="text-gray-600">Discover exclusive deals and benefits for your startup</p>
      </div>

      <Filters filters={filters} onFilterChange={handleFilterChange} />

      {deals.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <Search className="h-16 w-16 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No deals found</h3>
          <p className="text-gray-600">Try adjusting your filters or check back later for new deals.</p>
        </div>
      ) : (
        <>
          <div className="mb-6 flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Showing {deals.length} of {total} deals
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <Filter className="h-4 w-4" />
              <span>Filters applied</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="wait">
              {deals.map((deal: Deal, index: number) => (
                <DealCard key={deal.id} deal={deal} onClaim={handleClaim} />
              ))}
            </AnimatePresence>
          </div>

          {/* Pagination */}
          {data?.data?.pagination && (
            <div className="flex justify-center mt-8 space-x-2">
              <Button 
                variant="outline" 
                disabled={filters.page === 1}
                onClick={() => handleFilterChange('page', filters.page - 1)}
              >
                Previous
              </Button>
              <Button 
                variant="outline" 
                disabled={!data.data.pagination.hasNextPage}
                onClick={() => handleFilterChange('page', filters.page + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}