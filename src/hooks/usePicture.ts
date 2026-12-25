"use client";

import { useEffect, useState } from "react";

const LONGEST_WAIT = 5000;

/** Loads a picture ahead of time. undefined while it loads, then its address,
 * or "" when there is none or it can't be loaded. */
export function usePicture(url: string): string | undefined {
  const [loaded, setLoaded] = useState<{ url: string; src: string }>();

  useEffect(() => {
    if (!url) return;
    const picture = new Image();
    const finish = (src: string) => {
      clearTimeout(timer);
      picture.onload = null;
      picture.onerror = null;
      setLoaded({ url, src });
    };
    const timer = setTimeout(() => finish(""), LONGEST_WAIT);
    picture.onload = () => finish(url);
    picture.onerror = () => finish("");
    picture.src = url;
    return () => {
      clearTimeout(timer);
      picture.onload = null;
      picture.onerror = null;
    };
  }, [url]);

  if (!url) return "";
  return loaded?.url === url ? loaded.src : undefined;
}
