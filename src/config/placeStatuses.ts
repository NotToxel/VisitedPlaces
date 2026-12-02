import { Ban, Check, Heart, RotateCcw } from 'lucide-react';
import type { PlaceStatus } from '../store/useStore';

export const MARKED_STATUSES = ['VISITED', 'WISHLIST', 'REVISIT', 'AVOID'] as const;

export const STATUS_ICONS = { VISITED: Check, WISHLIST: Heart, REVISIT: RotateCcw, AVOID: Ban };

export const STATUS_LABELS: Record<PlaceStatus, string> = {
  VISITED: 'Visited',
  WISHLIST: 'Wishlist',
  REVISIT: 'Revisit',
  AVOID: 'Avoid',
  NONE: 'Unmarked',
};
