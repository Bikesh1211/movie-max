import { useState, useEffect } from "react";
import { DEFAULT_MAX_RATING } from "@/lib/content-filter";

export function useContentFilter() {
  const [maxRating, setMaxRating] = useState<string>(DEFAULT_MAX_RATING);

  useEffect(() => {
    fetch("/api/user/preferences/content_filter")
      .then((r) => r.json())
      .then((json) => {
        if (json.data?.maxRating) {
          setMaxRating(json.data.maxRating);
        }
      })
      .catch(() => {});
  }, []);

  return maxRating;
}
