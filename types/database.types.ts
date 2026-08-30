export type PropertyPurpose = 'sale' | 'rent';
export type PropertyStatus = 'for_sale' | 'for_rent' | 'sold' | 'rented';
export type ContentPlacement = 'home' | 'offers' | 'banner' | 'announcement' | 'special';

export interface Property {
  id: string;
  title: string;
  slug: string;
  property_type: string;
  purpose: PropertyPurpose;
  status: PropertyStatus;
  price: number;
  city: string;
  district: string;
  area_sqm: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  description: string | null;
  video_url: string | null;
  external_url: string | null;
  map_url: string | null;
  is_featured: boolean;
  is_published: boolean;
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

export interface PropertyWithImages extends Property {
  property_images: PropertyImage[];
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
  created_at: string;
}

export interface AdminProfile {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  created_at: string;
}

// نوع مبسّط متوافق مع بنية Supabase (يمكن استبداله لاحقاً بالنوع المولّد تلقائياً
// عبر: npx supabase gen types typescript)
type TableDef<Row> = { Row: Row; Insert: Partial<Row>; Update: Partial<Row> };

export interface Database {
  public: {
    Tables: {
      properties: TableDef<Property>;
      property_images: TableDef<PropertyImage>;
      offers: TableDef<Offer>;
      offer_images: TableDef<OfferImage>;
      social_links: TableDef<SocialLink>;
      site_settings: TableDef<SiteSetting>;
      content_blocks: TableDef<ContentBlock>;
      admin_profiles: TableDef<AdminProfile>;
    };
  };
}
