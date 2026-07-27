export type ServiceType = 'sale' | 'rent';
export type PropertyType = 'شقة' | 'فيلا' | 'أرض' | 'محل';
export type ListingStatus = 'pending' | 'approved' | 'rejected';
export type FurnishedStatus = 'مفروش' | 'غير مفروش';

export interface Listing {
  _id: string;
  serviceType: ServiceType;
  title: string;
  images: string[];
  city: string;
  location: string;
  // Only present on admin-authenticated responses — public endpoints omit it.
  deedNumber?: string;
  price: number;
  propertyType: PropertyType;
  rooms: number | null;
  furnished: FurnishedStatus | null;
  description: string;
  ownerName: string;
  ownerPhone: string;
  status: ListingStatus;
  createdAt: string;
  updatedAt: string;
}
