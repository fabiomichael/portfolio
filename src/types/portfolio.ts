export type CategoryKey =
  | 'book-covers'
  | 'social-media'
  | 'thumbnails'
  | 'social-branding';

type ProjectSubtype =
  | 'standard'
  | 'fb-cover'
  | 'fb-profile'
  | 'yt-thumbnail';

type LayoutType = 'single' | 'spread' | 'front_back_pair';

type Orientation = 'portrait' | 'landscape' | 'square';

interface ProjectView {
  thumb: string;
  full: string;
  width: number;
  height: number;
  thumbWidth: number;
  thumbHeight: number;
  fullWidth: number;
  fullHeight: number;
  aspectRatio: number;
}

export interface PortfolioProject {
  id: string;
  title: string;
  category: CategoryKey;
  categoryLabelAr: string;
  subtype: ProjectSubtype;
  featured: boolean;
  layoutType: LayoutType;
  isPrint: boolean;
  aspectRatio: number;
  width: number;
  height: number;
  orientation: Orientation;
  viewCount: number;
  views: {
    main: ProjectView;
    front?: ProjectView;
    back?: ProjectView;
    spread?: ProjectView;
  };
  notes: string;
  year: number;
}

interface PortfolioStats {
  totalProjects: number;
  totalViews: number;
  featuredCount: number;
  bookCoversCount: number;
  socialAndYoutubeCount: number;
  printCount: number;
  digitalCount: number;
  byCategory: Array<{
    key: CategoryKey;
    labelAr: string;
    count: number;
  }>;
  byOrientation: {
    portrait: number;
    landscape: number;
    square: number;
  };
  byFormat: {
    printCovers: number;
    socialPosts: number;
    ytThumbnails: number;
    fbCovers: number;
    fbProfiles: number;
  };
}

export interface ProjectsDataset {
  generatedAt: string;
  profile: {
    exists: boolean;
    path: string;
    width?: number;
    height?: number;
  };
  stats: PortfolioStats;
  projects: PortfolioProject[];
}
