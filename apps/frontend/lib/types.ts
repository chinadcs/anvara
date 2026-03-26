// Core types matching the Prisma schema

export type UserRole = 'sponsor' | 'publisher';

export interface Campaign {
  id: string;
  name: string;
  description?: string;
  budget: number;
  spent: number;
  status: 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'APPROVED';
  startDate: string;
  endDate: string;
  sponsorId: string;
  sponsor?: { id: string; name: string };
  cpmRate?: number;
  cpcRate?: number;
  targetCategories: string[];
  targetRegions: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface AdSlot {
  id: string;
  name: string;
  description?: string;
  type: 'DISPLAY' | 'VIDEO' | 'NEWSLETTER' | 'PODCAST';
  basePrice: number;
  isAvailable: boolean;
  publisherId: string;
  publisher?: { id: string; name: string; website?: string };
}

export interface Placement {
  id: string;
  impressions: number;
  clicks: number;
  status: 'PENDING' | 'ACTIVE' | 'COMPLETED';
  campaignId: string;
  adSlotId: string;
  conversions: number;
  agreedPrice: number;
  publisherId: string;
  createdAt: Date;
  updatedAt: Date;
  startDate: Date;
  endDate: Date;
  pricingModel: 'CPM' | 'CPC' | 'CPA' | 'FLAT_RATE';
  creativeId: string;
  campaign?: { id: string; name: string };
  creative?: { id: string; name: string; type: string };
  adSlot?: { id: string; name: string; type: string };
  publisher?: { id: string; name: string };
}

export interface Stats {
  sponsors: number;
  publishers: number;
  activeCampaigns: number;
  totalPlacements: number;
  metrics: {
    totalImpressions: number;
    totalClicks: number;
    totalConversions: number;
    avgCtr: number;
  };
}

export interface PublisherStats {
  totalAdSlots: number;
  activeAdSlots: number;
  totalImpressions: number;
  totalClicks: number;
  totalConversions: number;
  totalRevenue: number;
  meanCpm: string;
  meanCpc: string;
  meanCpa: string;
}

export interface SponsorStats {
  totalCampaigns: number;
  activeCampaigns: number;
  totalSpent: number;
  remainingBudget: number;
  totalImpressions: number;
  totalClicks: number;
  totalConversions: number;
  meanCpm: string;
  meanCpc: string;
  meanCpa: string;
}
