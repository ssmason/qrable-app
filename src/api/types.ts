/** Shapes returned by the qrable-app/v1 API. */

export type Item = {
  label: string;
  description: string;
  price: string | null;
  price_prefix: string;
  badge: string;
  allergens: string[];
};

export type ImageItem = { image_id: number };

export type Heading = {
  id: string;
  type: 'heading';
  title: string;
  note: string;
  visible: boolean;
  in_menu: boolean;
};

export type Section = {
  id: string;
  type: 'section';
  title: string;
  description: string;
  image_id: number;
  image_url?: string;
  items: (Item | ImageItem)[];
};

export type PriceList = { revision: string; entries: (Heading | Section)[] };

export type Me = {
  user_id: number;
  name: string;
  page_url: string;
  live: boolean;
  currency: { symbol: string; position: 'before' | 'after' | string };
  logo_url: string;
};

export type Stats = {
  last_7_days: { views: number; scans: number };
  last_30_days: { views: number; scans: number };
};

export type Change = { id: number; summary: string; tool: string; time: number; undone: boolean };

export const isItem = (item: Item | ImageItem): item is Item => 'label' in item;
export const isSection = (entry: Heading | Section): entry is Section => entry.type === 'section';

export type Allergen = { slug: string; label: string; colour: string };

export type Qr = { opens: string; svg: string; headings: Record<string, string> | [] };

export type Device = { id: string; name: string; created: number; last_used: number; this_device: boolean };

export type TicketSummary = {
  id: number;
  subject: string;
  status: 'open' | 'in_progress' | 'closed' | string;
  status_label: string;
  unread: boolean;
  updated: number;
};

export type Ticket = TicketSummary & {
  messages: { id: number; from: 'you' | 'support'; text: string; time: number }[];
};
