import { useEffect } from 'react';
import { LazyMotion, domMax } from 'framer-motion';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import projectsDataRaw from '../data/projects.json';
import { assetUrl } from '../config/siteConfig';
import { isMobileOrTouch } from '../utils/pointer';
import type { CategoryKey, PortfolioProject, ProjectsDataset } from '../types/portfolio';
import { GlassFolder3D } from './GlassFolder3D';
import { FeaturedShowcase } from './FeaturedShowcase';
import { Gallery, type GalleryFilterKey } from './Gallery';
import { ServicesBento } from './ServicesBento';
import { ContactFooter } from './ContactFooter';

const rawDataset = projectsDataRaw as ProjectsDataset;

function resolveView<T extends { thumb: string; full: string } | undefined>(view: T): T {
  if (!view) return view;
  return { ...view, thumb: assetUrl(view.thumb), full: assetUrl(view.full) };
}

const resolvedProjects: PortfolioProject[] = rawDataset.projects.map((p) => ({
  ...p,
  views: {
    main: resolveView(p.views.main),
    front: resolveView(p.views.front),
    back: resolveView(p.views.back),
    spread: resolveView(p.views.spread),
  },
}));

interface BelowFoldSectionsProps {
  galleryFilter: GalleryFilterKey;
  onFilterChange: (next: GalleryFilterKey) => void;
  onSelectDiscipline: (category: CategoryKey) => void;
  onSelectProject: (project: PortfolioProject, list: PortfolioProject[]) => void;
  onNavigateToSection?: (sectionId: string) => void;
  onScrollToTop: () => void;
  onReady?: () => void;
}

export function BelowFoldSections({
  galleryFilter,
  onFilterChange,
  onSelectDiscipline,
  onSelectProject,
  onNavigateToSection,
  onScrollToTop,
  onReady,
}: BelowFoldSectionsProps) {
  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      // Never trigger synchronous full-document ScrollTrigger.refresh() on mobile/touch
      if (!isMobileOrTouch()) {
        ScrollTrigger.refresh();
      }
      onReady?.();
    });
    return () => window.cancelAnimationFrame(id);
  }, [onReady]);

  return (
    <LazyMotion features={domMax}>
      <GlassFolder3D
        projects={resolvedProjects}
        onJumpToCategory={onSelectDiscipline}
        onSelectProject={onSelectProject}
      />

      <FeaturedShowcase
        projects={resolvedProjects}
        onSelectProject={onSelectProject}
      />

      <Gallery
        projects={resolvedProjects}
        activeFilter={galleryFilter}
        onFilterChange={onFilterChange}
        onSelectProject={onSelectProject}
      />

      <ServicesBento
        projects={resolvedProjects}
        onSelectProject={onSelectProject}
      />

      <ContactFooter
        onNavigateToSection={onNavigateToSection}
        onScrollToTop={onScrollToTop}
      />
    </LazyMotion>
  );
}
