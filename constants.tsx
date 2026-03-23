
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
  [BrandID.PROTECTION_BOSS]: {
    id: BrandID.PROTECTION_BOSS,
    name: 'The Protection Boss',
    identity: 'Security, Strength, Durability',
    style: '"Boss Level" toughness, dark textured concrete backgrounds, heavy industrial feel, steel and stone elements.',
    aesthetic: 'Security, Toughness, Industrial strength, "Boss Level".',
    visualElements: ['Black and white industrial photography', 'grayscale palette', 'dark textured concrete', 'steel vault doors', 'heavy shadows', 'grunge textures', 'feeling of impenetrability'],
    colors: [
      { name: 'Boss Gold', hex: '#FFC107' },
      { name: 'Textured Charcoal', hex: '#1F1F1F' },
      { name: 'Dark Slate', hex: '#0D0D0D' }
    ]
  },
  [BrandID.COVERAGE_BOSS]: {
    id: BrandID.COVERAGE_BOSS,
    name: 'The Coverage Boss',
    identity: 'Empowerment, Decision Making',
    style: 'Sharp, premium business look, asphalt black backgrounds, focus on the client being in charge.',
    aesthetic: 'Empowerment, Executive decision making, Premium Business.',
    visualElements: ['Elegant black and white business photography', 'monochrome sharp focus', 'clean asphalt textures', 'boardroom luxury', 'confident poses', '"Your Boss" vibes'],
    colors: [
      { name: 'Boss Gold', hex: '#FFC107' },
      { name: 'Asphalt Black', hex: '#181818' },
      { name: 'White', hex: '#FFFFFF' }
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
  },
  [BrandID.GREEN_BEANERY]: {
    id: BrandID.GREEN_BEANERY,
    name: 'The Green Beanery',
    identity: 'Organic, Artisanal, Cozy',
    style: 'Textured paper backgrounds, macro photography of coffee/beans, serif typography intertwined with elements, warm earthy lighting.',
    aesthetic: 'Organic, Artisanal, Cozy, Earthy.',
    visualElements: ['Textured paper backgrounds', 'macro shots of coffee foam/beans', 'rustic wood', 'warm natural sunlight', '"hygge" feel'],
    colors: [
      { name: 'Forest Green', hex: '#2E5A48' },
      { name: 'Cookie Beige', hex: '#C6B096' },
      { name: 'Cream Paper', hex: '#F9F7F2' },
      { name: 'Coffee Brown', hex: '#4E342E' }
    ]
  }
};
