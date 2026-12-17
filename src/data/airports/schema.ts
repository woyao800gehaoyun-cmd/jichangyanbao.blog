export type BillingType = 'monthly' | 'yearly' | 'one-time';

export interface AirportPackage {
  id: string;
  name: string;
  priceCny: number;
  priceLabel: string;
  trafficGb: number | null; // null when 待核验
  trafficLabel: string;
  billingType: BillingType;
  trafficPeriod: string;
  multiplier: number | null; // null when 待核验
  deviceLimit: string;
  validity: string;
  featured?: boolean;
  notes?: string;
}

export interface AirportBrand {
  slug: string;
  name: string;
  code: string; // Research dossier ID e.g. YN-BR-001
  logo: string;
  description: string;
  official_url: string;
  register_url: string;
  promo_code: string;
  pricing: string;
  packages: AirportPackage[];
  traffic: string;
  traffic_period: string;
  billing_type: BillingType[];
  route_type: string;
  protocols: string[];
  clients: string[];
  ip_type: string;
  refund_policy: string;
  advantages: string[];
  limitations: string[];
  audience: string[];
  ranking_basis: string;
  source: string;
  verification_status: '已核验' | '部分核验' | '待核验';
  last_verified: string;
  updated_at: string;
  display_order: number;
  promotion_status: 'active' | 'paused' | 'archived';
  cta_enabled: boolean;
}
