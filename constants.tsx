
import { BrandID, BrandIdentity } from './types';

export const BRANDS: Record<BrandID, BrandIdentity> = {
  [BrandID.INSURANCE_BOSS]: {
    id: BrandID.INSURANCE_BOSS,
    name: 'The Insurance Boss',
    identity: 'Noir Cinematic, Authority, Insider Knowledge',
    style: 'High contrast black & white photography, dramatic shadows, silhouette of man in fedora, gritty professional texture.',
    aesthetic: 'Noir Cinematic, "The Godfather" of insurance, serious, mysterious, insider authority.',
    visualElements: ['Strictly black and white photography', 'monochrome aesthetic', 'dramatic chiaroscuro lighting', 'silhouettes (fedora/suit)', 'film grain'],
    colors: [
      { name: 'Boss Gold', hex: '#FFC107' },
      { name: 'Black', hex: '#000000' },
      { name: 'White', hex: '#FFFFFF' },
      { name: 'Charcoal', hex: '#1F1F1F' }
    ]
  },
  [BrandID.LIFE_INSURANCE_BOSS]: {
    id: BrandID.LIFE_INSURANCE_BOSS,
    name: 'The Life Insurance Boss',
    identity: 'Legacy, Protection, Family Future',
    style: 'Deep, rich tones, cinematic lighting, focus on legacy and generational security, premium textures.',
    aesthetic: 'Legacy, Protection, Family Future, "Boss Level" security.',
    visualElements: ['Black and white cinematic photography', 'grayscale palette', 'rich textures', 'symbolic legacy items (watches, keys, documents)', 'heavy shadows', 'feeling of lasting security'],
    colors: [
      { name: 'Boss Gold', hex: '#FFC107' },
      { name: 'Textured Charcoal', hex: '#1F1F1F' },
      { name: 'Dark Slate', hex: '#0D0D0D' }
    ]
  },
  [BrandID.QUICK_COVERAGE]: {
    id: BrandID.QUICK_COVERAGE,
    name: 'Quick Coverage Insurance',
    identity: 'Modern Lifestyle & Secure Home',
    style: 'Premium high-key lifestyle photography, modern airy home interiors with large windows, authentic and happy families, polished surfaces, and a subtle cyan-to-transparent top gradient.',
    aesthetic: 'Clean, Airy, Modern Residential, High-end Photography.',
    visualElements: ['Bright natural window light', 'Modern minimalist kitchen/living interiors', 'Authentic happy expressions', 'Reflective surfaces', 'Soft teal/cyan gradient overlay at the top', 'Shallow depth of field'],
    colors: [
      { name: 'Cyan Header', hex: '#00A8B5' },
      { name: 'Airy White', hex: '#FFFFFF' },
      { name: 'Soft Grey', hex: '#F0F4F8' },
      { name: 'Modern Wood', hex: '#D2B48C' }
    ]
  }
};
