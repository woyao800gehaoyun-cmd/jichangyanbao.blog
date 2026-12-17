import type { AirportBrand, AirportPackage } from './schema';

const modules = import.meta.glob<{ default: AirportBrand }>('./entries/*.json', { eager: true });

export const allAirports: AirportBrand[] = Object.values(modules)
  .map((m) => m.default)
  .filter((b) => b.promotion_status !== 'archived')
  .sort((a, b) => a.display_order - b.display_order);

export function getAirportBySlug(slug: string): AirportBrand | undefined {
  return allAirports.find((a) => a.slug === slug);
}

export interface FlattenedPackage extends AirportPackage {
  brandSlug: string;
  brandName: string;
  brandCode: string;
  promoCode: string;
  registerUrl: string;
  routeType: string;
  protocols: string[];
  refundPolicy: string;
  verificationStatus: string;
  monthlyEquivalentPrice: number | null;
  pricePerGb: number | null;
}

export function getAllPackages(): FlattenedPackage[] {
  const out: FlattenedPackage[] = [];
  for (const b of allAirports) {
    for (const p of b.packages) {
      let monthlyEq: number | null = null;
      let totalGb: number | null = p.trafficGb;
      if (p.billingType === 'monthly') {
        monthlyEq = p.priceCny;
      } else if (p.billingType === 'yearly') {
        monthlyEq = Number((p.priceCny / 12).toFixed(2));
        totalGb = p.trafficGb !== null ? p.trafficGb * 12 : null;
      }
      const pricePerGb = totalGb && totalGb > 0 ? Number((p.priceCny / totalGb).toFixed(4)) : null;
      out.push({
        ...p,
        brandSlug: b.slug,
        brandName: b.name,
        brandCode: b.code,
        promoCode: b.promo_code,
        registerUrl: b.register_url,
        routeType: b.route_type,
        protocols: b.protocols,
        refundPolicy: b.refund_policy,
        verificationStatus: b.verification_status,
        monthlyEquivalentPrice: monthlyEq,
        pricePerGb
      });
    }
  }
  return out;
}

export function getLowestMonthlyPrice(brand: AirportBrand): number | null {
  const monthly = brand.packages.filter((p) => p.billingType === 'monthly');
  if (!monthly.length) return null;
  return Math.min(...monthly.map((p) => p.priceCny));
}

export function getBestCostPerGb(brand: AirportBrand): number | null {
  const pkgs = getAllPackages().filter((p) => p.brandSlug === brand.slug && p.pricePerGb !== null);
  if (!pkgs.length) return null;
  return Math.min(...pkgs.map((p) => p.pricePerGb as number));
}

export function getAirportsByCostEfficiency(): AirportBrand[] {
  return [...allAirports].sort((a, b) => {
    const ca = getBestCostPerGb(a) ?? 999;
    const cb = getBestCostPerGb(b) ?? 999;
    return ca - cb;
  });
}

export function getLatestBrandUpdateDate(): string {
  const dates = allAirports.map((a) => a.updated_at).sort();
  return dates[dates.length - 1] || '2026-12-17';
}
