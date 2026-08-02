export interface PortfolioImage {
  url: string;
  publicId: string;
  fileName: string;
}

export interface Profile {
  displayName: string;
  photoURL: string;
  photoPublicId: string;

  bio: string;

  skills: string;

  targetIncome: string;

  industry: string;

  experienceLevel: string;

  location: string;

  experience: string;

  portfolio: string;

  portfolioImages: PortfolioImage[];

  certifications: string;

  website: string;
}