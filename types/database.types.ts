export type PropertyPurpose = 'sale' | 'rent';
export type PropertyStatus =
  | 'for_sale'
  | 'for_rent'
  | 'available'
  | 'reserved'
  | 'sold'
  | 'rented'
  | 'unavailable';
export type PriceType = 'fixed' | 'min' | 'max' | 'range' | 'on_request' | 'none';
export type ContentPlacement = 'home' | 'offers' | 'banner' | 'announcement' | 'special';

export interface Street {
  direction: string;
  width: number | null;
}

export interface Property {
  id: string;
  title: string;
  slug: string;
  property_type: string | null;
  category: string | null;
  purpose: PropertyPurpose | null;
  purpose_text: string | null;
  status: PropertyStatus;

  // نظام السعر المرن
  price_type: PriceType | null;
  price: number | null;
  price_min: number | null;
  price_max: number | null;
  current_bid: number | null;

  // الموقع
  city: string | null;
  region: string | null;
  district: string | null;
  detailed_location: string | null;
  latitude: number | null;
  longitude: number | null;
  map_url: string | null;

  // المساحات والأبعاد
  area_sqm: number | null;
  land_area: number | null;
  building_area: number | null;
  land_length: number | null;
  land_width: number | null;
  land_depth: number | null;
  frontage_length: number | null;
  extra_dimensions: string | null;

  // تفاصيل المبنى
  rooms: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  living_rooms: number | null;
  majlis_count: number | null;
  kitchens: number | null;
  parking_spots: number | null;
  floors: number | null;
  property_age: number | null;
  build_year: number | null;

  // مصفوفات
  features: string[] | null;
  facades: string[] | null;
  streets: Street[] | null;

  description: string | null;
  additional_info: string | null;
  video_url: string | null;
  external_url: string | null;

  is_featured: boolean;
  is_published: boolean;
  view_count: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface PropertyImage {
  id: string;
  property_id: string;
  image_url: string;
  sort_order: number;
  is_cover: boolean;
  created_at: string;
}

export interface PropertyLink {
  id: string;
  property_id: string;
  label: string;
  icon_key: string;
  url: string;
  sort_order: number;
  created_at: string;
}

export interface PropertyVideo {
  id: string;
  property_id: string;
  video_url: string;
  is_external: boolean;
  sort_order: number;
  created_at: string;
}

export interface PropertyInternalInfo {
  property_id: string;
  owner_name: string | null;
  owner_phone: string | null;
  owner_whatsapp: string | null;
  referred_by: string | null;
  internal_reference: string | null;
  commission_value: string | null;
  contact_status: string | null;
  last_contact_date: string | null;
  internal_notes: string | null;
  extra_info: string | null;
  updated_at: string;
}

export interface PropertyWithImages extends Property {
  property_images: PropertyImage[];
  property_links?: PropertyLink[];
  property_videos?: PropertyVideo[];
  property_internal_info?: PropertyInternalInfo | null;
}

export interface Offer {
  id: string;
  title: string;
  description: string | null;
  price: number | null;
  image_url: string | null;
  video_url: string | null;
  external_url: string | null;
  start_date: string | null;
  end_date: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface OfferImage {
  id: string;
  offer_id: string;
  image_url: string;
  sort_order: number;
  is_cover: boolean;
  created_at: string;
}

export interface OfferWithImages extends Offer {
  offer_images: OfferImage[];
}

export interface SocialLink {
  id: string;
  label: string;
  icon_key: string;
  url: string;
  sort_order: number;
  is_visible: boolean;
  created_at: string;
}

export interface SiteSetting {
  key: string;
  value: string | null;
  updated_at: string;
}

export interface ContentBlock {
  id: string;
  placement: ContentPlacement;
  title: string | null;
  body: string | null;
  image_url: string | null;
  video_url: string | null;
  link_url: string | null;
  sort_order: number;
  is_active: boolean;
  is_animated: boolean;
  start_date: string | null;
  end_date: string | null;
  days_of_week: number[] | null;
  start_time: string | null;
  end_time: string | null;
  created_at: string;
}

export interface Certification {
  id: string;
  title: string | null;
  image_url: string;
  sort_order: number;
  is_visible: boolean;
  created_at: string;
}

export interface PageView {
  id: string;
  visitor_hash: string;
  path: string;
  property_id: string | null;
  viewed_at: string;
  view_date: string;
}

export interface AdminProfile {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  created_at: string;
}

type TableDef<Row> = { Row: Row; Insert: Partial<Row>; Update: Partial<Row> };

export interface Database {
  public: {
    Tables: {
      properties: TableDef<Property>;
      property_images: TableDef<PropertyImage>;
      property_links: TableDef<PropertyLink>;
      property_videos: TableDef<PropertyVideo>;
      property_internal_info: TableDef<PropertyInternalInfo>;
      offers: TableDef<Offer>;
      offer_images: TableDef<OfferImage>;
      social_links: TableDef<SocialLink>;
      site_settings: TableDef<SiteSetting>;
      content_blocks: TableDef<ContentBlock>;
      certifications: TableDef<Certification>;
      page_views: TableDef<PageView>;
      admin_profiles: TableDef<AdminProfile>;
    };
  };
}
