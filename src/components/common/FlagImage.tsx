import React, { useState, useEffect, useRef } from 'react';
import { 
  getPlaceFlagUrl, 
  getParentCountryFlagUrl, 
  fetchFlagAsBlobUrl, 
  resolvedBlobUrlCache 
} from '../../utils/flagUtils';

interface FlagImageProps {
  placeId: string;
  alt?: string;
  className?: string;
  title?: string;
  onClick?: (e: React.MouseEvent<HTMLImageElement>) => void;
}

export const FlagImage: React.FC<FlagImageProps> = ({
  placeId,
  alt = '',
  className = '',
  title,
  onClick,
}) => {
  const imageRef = useRef<HTMLImageElement>(null);
  const [isNearViewport, setIsNearViewport] = useState(false);
  const [loadedImageKey, setLoadedImageKey] = useState<string | null>(null);
  const [prevPlaceId, setPrevPlaceId] = useState(placeId);
  const [src, setSrc] = useState<string | null>(() => {
    return resolvedBlobUrlCache.get(placeId) ?? null;
  });

  // Synchronize state during render when placeId changes
  if (placeId !== prevPlaceId) {
    setPrevPlaceId(placeId);
    setSrc(resolvedBlobUrlCache.get(placeId) ?? null);
  }

  useEffect(() => {
    if (isNearViewport) return;
    const image = imageRef.current;
    if (!image || !('IntersectionObserver' in window)) {
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) {
        setIsNearViewport(true);
        observer.disconnect();
      }
    }, { rootMargin: '300px' });
    observer.observe(image);
    return () => observer.disconnect();
  }, [src, isNearViewport]);

  useEffect(() => {
    if (!isNearViewport && 'IntersectionObserver' in window) return;
    let active = true;

    async function loadFlag() {
      const primaryUrl = getPlaceFlagUrl(placeId);
      if (!primaryUrl) return;

      // Resolve through one cache-aware path. Giving the image the remote URL
      // first would load it twice and hide it again when the blob URL arrives.
      try {
        const blobUrl = await fetchFlagAsBlobUrl(placeId, primaryUrl);
        if (active) {
          setSrc(blobUrl);
        }
      } catch (err) {
        console.warn(`Primary flag load failed for ${placeId}:`, err);
        // Fallback to parent country flag if primary fails
        const fallbackUrl = getParentCountryFlagUrl(placeId);
        if (fallbackUrl) {
          try {
            const fallbackBlobUrl = await fetchFlagAsBlobUrl(placeId, fallbackUrl);
            if (active) {
              setSrc(fallbackBlobUrl);
            }
          } catch {
            if (active) {
              setSrc(fallbackUrl);
            }
          }
        } else {
          if (active) {
            setSrc(primaryUrl);
          }
        }
      }
    }

    loadFlag();

    return () => {
      active = false;
    };
  }, [placeId, isNearViewport]);

  const handleError = () => {
    const fallbackUrl = getParentCountryFlagUrl(placeId);
    if (fallbackUrl && src !== fallbackUrl) {
      setSrc(fallbackUrl);
    }
  };

  const imageKey = `${placeId}:${src}`;

  if (!getPlaceFlagUrl(placeId)) {
    return null;
  }

  return (
    <img
      key={placeId}
      ref={imageRef}
      src={src ?? undefined}
      alt={alt}
      className={`flag-image--shape ${className} ${loadedImageKey === imageKey ? '' : 'flag-image--pending'}`}
      title={title}
      onClick={onClick}
      onLoad={() => setLoadedImageKey(imageKey)}
      onError={handleError}
      loading={isNearViewport ? 'eager' : 'lazy'}
    />
  );
};
