
export enum BrandID {
  INSURANCE_BOSS = 'THE_INSURANCE_BOSS',
  LIFE_INSURANCE_BOSS = 'THE_LIFE_INSURANCE_BOSS',
  QUICK_COVERAGE = 'QUICK_COVERAGE_INSURANCE'
}

export enum OutputFormat {
  IG_POST = 'IG_POST',
  IG_STORY = 'IG_STORY',
  LINKEDIN_POST = 'LINKEDIN_POST'
}

export enum AssetType {
  POST = 'POST',
  QUOTE = 'QUOTE',
  VIDEO = 'VIDEO'
}

export interface BrandIdentity {
  id: BrandID;
  name: string;
  identity: string;
  style: string;
  colors: {
    name: string;
    hex: string;
  }[];
  visualElements: string[];
  aesthetic: string;
}

export interface BatchItem {
  id: string;
  type: AssetType;
  subject: string;
  negativePrompt?: string;
}

export interface GenerationResult {
  id: string;
  type: AssetType;
  polishedPrompt: string;
  imageUrl: string;
  status: 'pending' | 'generating' | 'completed' | 'failed';
}
