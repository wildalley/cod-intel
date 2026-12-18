import { useEffect, useState } from 'react';
import { seasonEvents } from './season';

// The announcements specify calendar dates, not exact server reset timestamps.
export function localDay(now:Date) {
  return [now.getFullYear(), String(now.getMonth()+1).padStart(2,'0'), String(now.getDate()).padStart(2,'0')].join('-');
}

export function useSeasonEvents() {
  const [day,setDay] = useState(()=>localDay(new Date()));
  useEffect(()=>{
    let timer:number;
    const refresh = ()=>{
      const now = new Date();
      setDay(localDay(now));
      const midnight = new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
      window.clearTimeout(timer);
      timer = window.setTimeout(refresh,midnight.getTime()-now.getTime());
    };
    refresh();
    document.addEventListener('visibilitychange',refresh);
    return ()=>{
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange',refresh);
    };
  },[]);
  return seasonEvents(day);
}
