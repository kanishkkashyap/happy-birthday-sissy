export type IllustrationType =
  | 'radiance'
  | 'candid'
  | 'glow'
  | 'bond'
  | 'celebration';

export interface MemoryPhoto {
  id: string;
  title: string;
  date: string;
  note: string;
  imageUrl?: string;
  illustrationType: IllustrationType;
  accentColor: string;
}

export interface CelebrationConfig {
  recipientName: string;
  senderName: string;
  belatedBadge: string;
  giftSubtitle: string;
  wallSubtitle: string;
  letterBadge: string;
  letterHeading: string;
  letterEdition: string;
  letterBody: string;
  letterSignoffPrefix: string;
  companionMessages: string[];
  memories: Omit<MemoryPhoto, 'imageUrl'>[];
}

export type CelebrationPhase = 'gift' | 'cake' | 'celebration';
