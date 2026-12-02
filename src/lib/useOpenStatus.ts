import { useEffect, useState } from 'react';
import { getOpenStatus, type OpenStatus } from './hours';
import { useSiteData } from './store';

export function useOpenStatus(): OpenStatus {
  const { data } = useSiteData();
  const [status, setStatus] = useState(() => getOpenStatus(data.hours));
  useEffect(() => {
    setStatus(getOpenStatus(data.hours));
    const t = window.setInterval(() => setStatus(getOpenStatus(data.hours)), 30_000);
    return () => window.clearInterval(t);
  }, [data.hours]);
  return status;
}
