'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Claim } from '@/lib/types';
import { useQuery } from '@tanstack/react-query';
import { claimsAPI } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Calendar, 
  CheckCircle, 
  Clock, 
  Shield, 
  TrendingUp, 
  Users, 
  XCircle,
  RefreshCw,
  ExternalLink
} from 'lucide-react';

const ClaimStatusBadge = ({ status }: { status: string }) => {
  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'pending':
        return { variant: 'secondary', icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-50' };
      case 'approved':
        return { variant: 'success', icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50' };
      case 'rejected':
        return { variant: 'destructive', icon: XCircle, color: 'text-red-600', bg: 'bg-red-50' };
      case 'expired':
        return { variant: 'outline', icon: Clock, color: 'text-gray-600', bg: 'bg-gray-50' };
      default:
        return { variant: 'secondary', icon: Clock, color: 'text-gray-600', bg: 'bg-gray-50' };
    }
  };

  const config = getStatusConfig(status);
  const Icon = config.icon;

  return (
    <Badge variant={config.variant as any} className={`${config.bg} ${config.color} border-0`}>
      <Icon className="h-3 w-3 mr-1" />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </Badge>
  );
};

const VerificationStatusBadge = ({ status }: { status: string }) => {
  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'pending':
        return { variant: 'secondary', color: 'text-yellow-600', bg: 'bg-yellow-50' };
      case 'verified':
        return { variant: 'success', color: 'text-green-600', bg: 'bg-green-50' };
      case 'failed':
        return { variant: 'destructive', color: 'text-red-600', bg: 'bg-red-50' };
      default:
        return { variant: 'secondary', color: 'text-gray-600', bg: 'bg-gray-50' };
    }
  };

  const config = getStatusConfig(status);

  return (
    <Badge variant={config.variant as any} className={`${config.bg} ${config.color} border-0`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </Badge>
  );
};

const ClaimCard = ({ claim }: { claim: Claim }) => {
  return (
    <motion.div
      className="group"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="hover:shadow-lg transition-all duration-300 border-gray-200 group-hover:border-primary-200">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <CardTitle className="text-lg">{claim.dealDetails?.title}</CardTitle>
              <CardDescription className="flex items-center space-x-2">
                <span>{claim.dealDetails?.partnerName}</span>
                <Badge variant="secondary" className="text-xs">
                  {claim.dealDetails?.category}
                </Badge>
              </CardDescription>
            </div>
            <div className="flex flex-col items-end space-y-2">
              <ClaimStatusBadge status={claim.status} />
              {claim.verificationRequired && (
                <VerificationStatusBadge status={claim.verificationStatus} />
              )}
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4" />
              <span>Claimed: {new Date(claim.claimedAt).toLocaleDateString()}</span>
            </div>
            {claim.approvedAt && (
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>Approved: {new Date(claim.approvedAt).toLocaleDateString()}</span>
              </div>
            )}
            {claim.expiresAt && (
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4" />
                <span>Expires: {new Date(claim.expiresAt).toLocaleDateString()}</span>
              </div>
            )}
          </div>

          {claim.rejectionReason && claim.status === 'rejected' && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <div className="text-sm font-medium text-red-800 mb-1">Rejection Reason</div>
              <p className="text-sm text-red-700">{claim.rejectionReason}</p>
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <Shield className="h-4 w-4" />
              <span>Verification: {claim.verificationRequired ? 'Required' : 'Not Required'}</span>
            </div>
            
            <div className="flex space-x-2">
              {claim.status === 'pending' && (
                <Button variant="outline" size="sm" className="text-xs">
                  <RefreshCw className="h-3 w-3 mr-1" />
                  Check Status
                </Button>
              )}
              {claim.status === 'approved' && (
                <Button size="sm" className="text-xs">
                  <ExternalLink className="h-3 w-3 mr-1" />
                  Access Deal
                </Button>
              )}
              {claim.status === 'rejected' && (
                <Button variant="outline" size="sm" className="text-xs">
                  <RefreshCw className="h-3 w-3 mr-1" />
                  Appeal
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

const DashboardStats = ({ claims }: { claims: Claim[] }) => {
  const stats = {
    total: claims.length,
    pending: claims.filter(c => c.status === 'pending').length,
    approved: claims.filter(c => c.status === 'approved').length,
    rejected: claims.filter(c => c.status === 'rejected').length,
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
              <div className="text-sm text-gray-600">Total Claims</div>
            </div>
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-white" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
              <div className="text-sm text-gray-600">Pending</div>
            </div>
            <div className="w-12 h-12 bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-lg flex items-center justify-center">
              <Clock className="h-6 w-6 text-white" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-green-600">{stats.approved}</div>
              <div className="text-sm text-gray-600">Approved</div>
            </div>
            <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-lg flex items-center justify-center">
              <CheckCircle className="h-6 w-6 text-white" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-red-600">{stats.rejected}</div>
              <div className="text-sm text-gray-600">Rejected</div>
            </div>
            <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-red-600 rounded-lg flex items-center justify-center">
              <XCircle className="h-6 w-6 text-white" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('all');

  const { data, isLoading, error } = useQuery({
    queryKey: ['user-claims', user?.id],
    queryFn: () => claimsAPI.getUserClaims(user!.id),
    enabled: !!user,
  });

  const claims = data?.data || [];

  const filteredClaims = claims.filter((claim: Claim) => {
    if (activeTab === 'all') return true;
    return claim.status === activeTab;
  });

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-gray-600 mb-4">Please log in to view your dashboard</div>
          <Button onClick={() => window.location.href = '/auth/login'}>
            Go to Login
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="spinner mx-auto h-8 w-8 mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 mb-4">Error loading dashboard</div>
          <Button onClick={() => window.location.reload()}>Try Again</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">Welcome back, {user.firstName}! Here's an overview of your claimed deals.</p>
      </div>

      <DashboardStats claims={claims} />

      <Card>
        <CardHeader>
          <CardTitle>Your Claims</CardTitle>
          <CardDescription>
            Track the status of your deal claims and manage your benefits
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
            <TabsList>
              <TabsTrigger value="all">All Claims</TabsTrigger>
              <TabsTrigger value="pending">Pending</TabsTrigger>
              <TabsTrigger value="approved">Approved</TabsTrigger>
              <TabsTrigger value="rejected">Rejected</TabsTrigger>
            </TabsList>
          </Tabs>

          {filteredClaims.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <Users className="h-16 w-16 mx-auto" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {activeTab === 'all' ? 'No claims yet' : `No ${activeTab} claims`}
              </h3>
              <p className="text-gray-600 mb-6">
                {activeTab === 'all' 
                  ? 'Start claiming deals to see them here.' 
                  : `You don't have any ${activeTab} claims at the moment.`}
              </p>
              <Button onClick={() => window.location.href = '/deals'}>
                Browse Deals
              </Button>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredClaims.map((claim: Claim) => (
                  <ClaimCard key={claim.id} claim={claim} />
                ))}
              </div>
            </AnimatePresence>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-900">Browse More Deals</h3>
                <p className="text-sm text-gray-600 mt-1">Discover new opportunities</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => window.location.href = '/deals'}>
                View Deals
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-900">Verify Your Account</h3>
                <p className="text-sm text-gray-600 mt-1">Unlock premium deals</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => window.location.href = '/profile'}>
                Verify Now
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-900">Refer a Friend</h3>
                <p className="text-sm text-gray-600 mt-1">Earn rewards together</p>
              </div>
              <Button variant="outline" size="sm">
                Share Link
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}