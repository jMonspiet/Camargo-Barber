import { useEffect, useState } from 'react';
import {
  resolveServicesViewportProfile,
  type ServicesViewportProfile,
} from './servicesCatalog';

function readViewportProfile(): ServicesViewportProfile {
  if (typeof window === 'undefined') {
    return 'desktopWide';
  }
  return resolveServicesViewportProfile(window.innerWidth);
}

export function useServicesViewport(): ServicesViewportProfile {
  const [profile, setProfile] = useState<ServicesViewportProfile>(() =>
    readViewportProfile(),
  );

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const handleResize = () => {
      const nextProfile = resolveServicesViewportProfile(window.innerWidth);
      setProfile((prev) => (prev === nextProfile ? prev : nextProfile));
    };

    handleResize();
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return profile;
}
