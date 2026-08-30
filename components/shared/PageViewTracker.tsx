'use client';

import { useEffect, useRef } from 'react';
import { recordPageView } from '@/lib/analytics';

export default function PageViewTracker({
  path,
  propertyId,
}: {
  path: string;
  propertyId?: string;
}) {
  const fired = useRef(false);

  useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    recordPageView(path, propertyId);
  }, [path, propertyId]);

  return null;
}
