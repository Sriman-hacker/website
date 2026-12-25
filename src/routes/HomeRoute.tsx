import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ChapterThread } from '../components/layout/ChapterThread';
import { PROFILE } from '../data/profile';
import { scrollToTarget, ScrollTrigger } from '../lib/motion';
import { AboutSection } from '../sections/AboutSection';
import { AchievementsSection } from '../sections/AchievementsSection';
import { ActivitiesSection } from '../sections/ActivitiesSection';
import { ContactSection } from '../sections/ContactSection';
import { EducationSection } from '../sections/EducationSection';
import { ExperienceSection } from '../sections/ExperienceSection';
import { ExpertiseSection } from '../sections/ExpertiseSection';
import { HeroSection } from '../sections/HeroSection';
import { PresentationsSection } from '../sections/PresentationsSection';
import { PublicationsSection } from '../sections/PublicationsSection';
import { ResearchSection } from '../sections/ResearchSection';

export default function HomeRoute({ play }: { play: boolean }) {
  const { state } = useLocation() as { state?: { section?: string } };

  useEffect(() => {
    document.title = `${PROFILE.name} — Commerce Researcher, Scholar & Author`;
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    const t = window.setTimeout(() => {
      ScrollTrigger.refresh();
      if (state?.section) scrollToTarget(state.section, true);
    }, 120);

    let lastH = document.body.offsetHeight;
    let debounce: number | undefined;
    const ro = new ResizeObserver(() => {
      if (document.body.offsetHeight !== lastH) {
        lastH = document.body.offsetHeight;
        window.clearTimeout(debounce);
        debounce = window.setTimeout(() => ScrollTrigger.refresh(), 150);
      }
    });
    ro.observe(document.body);

    return () => {
      window.clearTimeout(t);
      window.clearTimeout(debounce);
      ro.disconnect();
    };
  }, [state]);

  return (
    <>
      <div className="act-one">
        <HeroSection play={play} />
        <AboutSection />
      </div>
      <EducationSection />
      <ExperienceSection />
      <PublicationsSection />
      <ResearchSection />
      <PresentationsSection />
      <ExpertiseSection />
      <ActivitiesSection />
      <AchievementsSection />
      <ContactSection />
      <ChapterThread />
    </>
  );
}
