'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Lock, CheckCircle, Clock, TrendingUp, DollarSign, Calendar, Users, Shield, Zap, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dealsAPI, claimsAPI } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';

const DealDetailsPage = ({ params }: { params: { id: string } }) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [claiming, setClaiming] = useState(false);

  const { data: deal, isLoading } = useQuery({
    queryKey: ['deal', params.id],
    queryFn: () => dealsAPI.getById(params.id),
  });

  const claimMutation = useMutation({
    mutationFn: (data: { dealId: string; verificationRequired: boolean }) => claimsAPI.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-deals', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['deals'] });
      setClaiming(false);
    },
    onError: () => {
      setClaiming(false);
    },
  });

  const handleClaim = async () => {
    if (!user) {
      // Redirect to login
      window.location.href = '/auth/login';
      return;
    }

    setClaiming(true);
    try {
      await claimMutation.mutateAsync({
        dealId: params.id,
        verificationRequired: deal?.data.verificationRequired || false,
      });
    } catch (error) {
      console.error('Claim failed:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="spinner mx-auto h-8 w-8 mb-4"></div>
          <p className="text-gray-600">Loading deal details...</p>
        </div>
      </div>
    );
  }

  if (!deal?.data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 mb-4">Deal not found</div>
          <Link href="/deals">
            <Button>Back to Deals</Button>
          </Link>
        </div>
      </div>
    );
  }

  const d = deal.data;

  const getDiscountText = () => {
    switch (d.discountType) {
      case 'percentage':
        return `${d.discountValue}% off`;
      case 'fixed':
        return `$${d.discountValue} off`;
      case 'free-tier':
        return 'Free Tier';
      case 'credits':
        return `$${d.discountValue} credits`;
      default:
        return '';
    }
  };

  const getStatusBadge = () => {
    const now = new Date();
    if (d.startDate > now) return { variant: 'secondary' as const, text: 'Upcoming' };
    if (d.endDate < now) return { variant: 'destructive' as const, text: 'Expired' };
    return { variant: 'default' as const, text: 'Active' };
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Link href="/deals" className="inline-flex items-center text-gray-600 hover:text-gray-900 transition-colors">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Deals
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Deal Header */}
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-r from-primary-500 to-primary-600 rounded-lg flex items-center justify-center">
                      <TrendingUp className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-2xl">{d.title}</CardTitle>
                      <CardDescription className="flex items-center space-x-2">
                        <span>{d.partnerName}</span>
                        <Badge variant="secondary">{d.category}</Badge>
                        <Badge variant={getStatusBadge().variant}>
                          {getStatusBadge().text}
                        </Badge>
                      </CardDescription>
                    </div>
                  </div>
                  
                  {d.isLocked && (
                    <div className="flex items-center space-x-2 text-orange-600 bg-orange-50 px-3 py-2 rounded-lg">
                      <Lock className="h-4 w-4" />
                      <span className="text-sm font-medium">This deal requires account verification</span>
                    </div>
                  )}
                </div>
                
                <div className="text-right">
                  <div className="text-2xl font-bold text-primary-600">{getDiscountText()}</div>
                  <div className="text-sm text-gray-500">Special Offer</div>
                </div>
              </div>
            </CardHeader>
            
            <CardContent>
              <p className="text-gray-600 text-lg leading-relaxed mb-6">{d.description}</p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <Calendar className="h-5 w-5 text-gray-600" />
                  <div>
                    <div className="text-sm font-medium text-gray-900">Valid Until</div>
                    <div className="text-sm text-gray-600">
                      {new Date(d.endDate).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <Users className="h-5 w-5 text-gray-600" />
                  <div>
                    <div className="text-sm font-medium text-gray-900">Claims</div>
                    <div className="text-sm text-gray-600">
                      {d.currentClaims}/{d.claimLimit || 'Unlimited'}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <Shield className="h-5 w-5 text-gray-600" />
                  <div>
                    <div className="text-sm font-medium text-gray-900">Verification</div>
                    <div className="text-sm text-gray-600">
                      {d.verificationRequired ? 'Required' : 'Not Required'}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Eligibility Requirements */}
          <Card>
            <CardHeader>
              <CardTitle>Eligibility Requirements</CardTitle>
              <CardDescription>
                Make sure your startup meets these criteria before claiming this deal
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {d.eligibilityRequirements.map((requirement: string, index: number) => (
                  <li key={index} className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                    <span className="text-gray-700">{requirement}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Partner Information */}
          <Card>
            <CardHeader>
              <CardTitle>About {d.partnerName}</CardTitle>
              <CardDescription>
                Learn more about our partner and their offerings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600">
                    {d.partnerName} is a leading provider in the {d.category} space, 
                    offering premium solutions for startups and growing businesses.
                  </p>
                  <div className="mt-4 flex space-x-4">
                    <Button variant="outline" size="sm">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Visit Website
                    </Button>
                    <Button variant="outline" size="sm">
                      <Zap className="h-4 w-4 mr-2" />
                      Learn More
                    </Button>
                  </div>
                </div>
                <div className="w-20 h-20 bg-gradient-to-r from-gray-200 to-gray-300 rounded-lg flex items-center justify-center">
                  <span className="text-gray-600 font-medium text-sm">Logo</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Claim Card */}
          <Card>
            <CardHeader>
              <CardTitle>Claim This Deal</CardTitle>
              <CardDescription>
                Ready to get started? Claim this deal now and unlock exclusive benefits.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Discount</span>
                  <span className="font-medium">{getDiscountText()}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Partner</span>
                  <span className="font-medium">{d.partnerName}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Category</span>
                  <Badge variant="secondary" className="text-xs">{d.category}</Badge>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Status</span>
                  <Badge variant={getStatusBadge().variant} className="text-xs">
                    {getStatusBadge().text}
                  </Badge>
                </div>
              </div>
              
              <div className="space-y-3">
                {d.isLocked ? (
                  <div className="text-center space-y-3">
                    <div className="flex items-center justify-center space-x-2 text-orange-600 bg-orange-50 p-3 rounded-lg">
                      <Lock className="h-5 w-5" />
                      <span className="font-medium">Account Verification Required</span>
                    </div>
                    <p className="text-sm text-gray-600">
                      Please verify your account to access this exclusive deal.
                    </p>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => window.location.href = '/dashboard'}
                    >
                      Go to Dashboard
                    </Button>
                  </div>
                ) : (
                  <Button 
                    className="w-full"
                    size="lg"
                    onClick={handleClaim}
                    disabled={claiming || !user}
                  >
                    {claiming ? (
                      <>
                        <div className="spinner h-4 w-4 mr-2"></div>
                        Claiming...
                      </>
                    ) : (
                      'Claim Deal Now'
                    )}
                  </Button>
                )}
              </div>
              
              <div className="text-xs text-gray-500 text-center">
                By claiming this deal, you agree to our terms and conditions.
              </div>
            </CardContent>
          </Card>

          {/* Deal Stats */}
          <Card>
            <CardHeader>
              <CardTitle>Deal Stats</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Total Claims</span>
                  <span className="font-medium">{d.currentClaims}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Limit</span>
                  <span className="font-medium">{d.claimLimit || 'Unlimited'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Remaining</span>
                  <span className="font-medium text-green-600">
                    {d.claimLimit ? d.claimLimit - d.currentClaims : 'Unlimited'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full justify-start">
                <ExternalLink className="h-4 w-4 mr-2" />
                Visit Partner Site
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Clock className="h-4 w-4 mr-2" />
                View Similar Deals
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Shield className="h-4 w-4 mr-2" />
                Contact Support
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default DealDetailsPage;