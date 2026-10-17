import React, { memo, useState, useEffect, useRef, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { hexGridData } from '../../utils/hexGridData';
import { getFillColor, showMapTooltip, hideMapTooltip, formatStatusLabel } from '../../utils/mapUtils';

interface HexagonMapProps {
  highlightedCountry?: string | null;
  selectedCountry?: string;
  getCountryFill?: (countryId: string) => string;
  getCountryTooltip?: (countryId: string) => string;
  onCountryKeySelect?: (countryId: string) => void;
  showResetControl?: boolean;
  showLabels?: boolean;
  fitPadding?: number;
  showVisited: boolean;
  showWishlist: boolean;
  showAvoid: boolean;
  showRevisit: boolean;
  onCountryClick: (countryId: string, event: React.MouseEvent) => void;
}

const RADIUS = 11;
// Pointy-top hexagons
const X_SPACING = Math.sqrt(3) * RADIUS;
const Y_SPACING = RADIUS * 1.5;

const SVG_W = 900;
const SVG_H = 550;

// Fit the authored cartogram, including detached islands, on reset and first load.
const centers = Object.values(hexGridData).map(hexCenter);
const minX = Math.min(...centers.map(dot => dot.cx)) - X_SPACING / 2;
const maxX = Math.max(...centers.map(dot => dot.cx)) + X_SPACING / 2;
const minY = Math.min(...centers.map(dot => dot.cy)) - RADIUS;
const maxY = Math.max(...centers.map(dot => dot.cy)) + RADIUS;
const INITIAL_ZOOM = Math.min((SVG_W - 100) / (maxX - minX), (SVG_H - 120) / (maxY - minY));
const INITIAL_TX = SVG_W / 2 / INITIAL_ZOOM - (minX + maxX) / 2;
const INITIAL_TY = SVG_H / 2 / INITIAL_ZOOM - (minY + maxY) / 2;

const generateHexagonPath = (r: number) => {
  const angles = [0, 60, 120, 180, 240, 300];
  const points = angles.map(angle => {
    const rad = (angle - 30) * (Math.PI / 180);
    return `${r * Math.cos(rad)},${r * Math.sin(rad)}`;
  });
  return `M${points.join('L')}Z`;
};

const HEX_PATH = generateHexagonPath(RADIUS);



/** SVG group-space pixel centre for a hex grid dot */
function hexCenter(dot: { x: number; y: number }) {
  return {
    cx: dot.x * X_SPACING + (dot.y % 2 === 1 ? X_SPACING / 2 : 0) + 40,
    cy: dot.y * Y_SPACING + 30,
  };
}

const HexagonMapBase: React.FC<HexagonMapProps> = ({
  highlightedCountry,
  selectedCountry,
  getCountryFill,
  getCountryTooltip,
  onCountryKeySelect,
  showResetControl = true,
  showLabels = true,
  fitPadding = 60,
  showVisited,
  showWishlist,
  showAvoid,
  showRevisit,
  onCountryClick
}) => {
  const { places } = useStore();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const baseHighlighted = highlightedCountry ? highlightedCountry.split('-')[0] : null;
  const [isDragging, setIsDragging] = useState(false);

  // Viewport transform: the SVG group gets  scale(zoom) translate(tx, ty)
  // A group coord (gx, gy) → screen viewbox (zoom*(gx+tx), zoom*(gy+ty))
  const [tx, setTx] = useState(INITIAL_TX);
  const [ty, setTy] = useState(INITIAL_TY);
  const [zoom, setZoom] = useState(INITIAL_ZOOM);
  const [svgHeight, setSvgHeight] = useState(SVG_H);
  const fittedZoom = Math.max(0.1, Math.min((SVG_W - fitPadding * 2) / (maxX - minX), (svgHeight - fitPadding * 2) / (maxY - minY)));
  const fittedTx = SVG_W / 2 / fittedZoom - (minX + maxX) / 2;
  const fittedTy = svgHeight / 2 / fittedZoom - (minY + maxY) / 2;

  const liveRef = useRef({ tx: INITIAL_TX, ty: INITIAL_TY, zoom: INITIAL_ZOOM });
  const animRef = useRef<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) setSvgHeight(SVG_W * height / width);
    });
    observer.observe(svg);
    return () => {
      observer.disconnect();
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, []);

  // Drag tracking
  const dragRef = useRef<{
    startX: number; startY: number;
    startTx: number; startTy: number;
    moved: boolean;
  } | null>(null);

  // Touch tracking (pan and pinch-to-zoom)
  const touchRef = useRef<{
    startX: number; startY: number;
    startTx: number; startTy: number;
    startDistance: number;
    startZoom: number;
    midVx: number; midVy: number;
    moved: boolean;
  } | null>(null);

  // Global drag-moved tracker to prevent clicks on drag release
  const hasMovedRef = useRef(false);

  // --- Helper: client pixel → SVG viewBox coords ---
  const clientToViewbox = useCallback((clientX: number, clientY: number) => {
    if (!svgRef.current) return { vx: 0, vy: 0 };
    const rect = svgRef.current.getBoundingClientRect();
    return {
      vx: (clientX - rect.left) / rect.width * SVG_W,
      vy: (clientY - rect.top) / rect.height * svgHeight,
    };
  }, [svgHeight]);

  const constrainTranslation = useCallback((proposedTx: number, proposedTy: number, currentZoom: number) => {
    const gx = SVG_W / 2 / currentZoom - proposedTx;
    const gy = svgHeight / 2 / currentZoom - proposedTy;
    const minGx = -200;
    const maxGx = SVG_W + 200;
    const minGy = -150;
    const maxGy = SVG_H + 150;
    const constrainedGx = Math.max(minGx, Math.min(maxGx, gx));
    const constrainedGy = Math.max(minGy, Math.min(maxGy, gy));
    return {
      tx: SVG_W / 2 / currentZoom - constrainedGx,
      ty: svgHeight / 2 / currentZoom - constrainedGy,
    };
  }, [svgHeight]);

  // --- Animation ---
  const animateTo = useCallback((targetTx: number, targetTy: number, targetZoom: number) => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const step = () => {
      const live = liveRef.current;
      const f = reduceMotion ? 1 : 0.1;
      live.tx += (targetTx - live.tx) * f;
      live.ty += (targetTy - live.ty) * f;
      live.zoom += (targetZoom - live.zoom) * f;

      const constrained = constrainTranslation(live.tx, live.ty, live.zoom);
      setTx(constrained.tx);
      setTy(constrained.ty);
      setZoom(live.zoom);
      const done =
        Math.abs(targetTx - live.tx) < 0.15 &&
        Math.abs(targetTy - live.ty) < 0.15 &&
        Math.abs(targetZoom - live.zoom) < 0.005;
      if (!done) {
        animRef.current = requestAnimationFrame(step);
      } else {
        const finalConstrained = constrainTranslation(targetTx, targetTy, targetZoom);
        live.tx = finalConstrained.tx; live.ty = finalConstrained.ty; live.zoom = targetZoom;
        setTx(finalConstrained.tx); setTy(finalConstrained.ty); setZoom(targetZoom);
      }
    };
    animRef.current = requestAnimationFrame(step);
  }, [constrainTranslation]);

  // --- Pan to highlighted country ---
  useEffect(() => {
    if (!baseHighlighted) {
      animateTo(fittedTx, fittedTy, fittedZoom);
      return;
    }
    const dot = (hexGridData as Record<string, { x: number; y: number; name: string }>)[baseHighlighted];
    if (!dot) return;
    const { cx, cy } = hexCenter(dot);
    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;
    const targetZoom = isMobile ? 4.8 : 3.5;
    // Centre (cx, cy) in viewbox: targetZoom*(cx + targetTx) = SVG_W/2
    const targetTx = SVG_W / 2 / targetZoom - cx;
    const targetTy = (svgHeight / (isMobile ? 1.7 : 2)) / targetZoom - cy;
    animateTo(targetTx, targetTy, targetZoom);
  }, [baseHighlighted, animateTo, fittedTx, fittedTy, fittedZoom, svgHeight]);

  // --- Wheel zoom: anchored to cursor ---
  const handleWheel = useCallback((e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    const { vx, vy } = clientToViewbox(e.clientX, e.clientY);
    const factor = e.deltaY < 0 ? 1.1 : 0.9;
    const oldZoom = liveRef.current.zoom;
    const newZoom = Math.max(0.4, Math.min(12, oldZoom * factor));

    const newTx = liveRef.current.tx + vx * (1 / newZoom - 1 / oldZoom);
    const newTy = liveRef.current.ty + vy * (1 / newZoom - 1 / oldZoom);
    const constrained = constrainTranslation(newTx, newTy, newZoom);

    if (animRef.current) cancelAnimationFrame(animRef.current);
    liveRef.current.zoom = newZoom;
    liveRef.current.tx = constrained.tx;
    liveRef.current.ty = constrained.ty;
    setZoom(newZoom);
    setTx(constrained.tx);
    setTy(constrained.ty);
  }, [clientToViewbox, constrainTranslation]);

  // --- Drag pan ---
  const handleMouseDown = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    if (animRef.current) cancelAnimationFrame(animRef.current);
    setIsDragging(true);
    hasMovedRef.current = false;
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startTx: liveRef.current.tx,
      startTy: liveRef.current.ty,
      moved: false,
    };
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    if (!dragRef.current || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    // Convert screen delta → viewbox delta → group delta
    const dx = (e.clientX - dragRef.current.startX) * (SVG_W / rect.width) / liveRef.current.zoom;
    const dy = (e.clientY - dragRef.current.startY) * (svgHeight / rect.height) / liveRef.current.zoom;
    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
      dragRef.current.moved = true;
      hasMovedRef.current = true;
    }
    const newTx = dragRef.current.startTx + dx;
    const newTy = dragRef.current.startTy + dy;
    const constrained = constrainTranslation(newTx, newTy, liveRef.current.zoom);

    if (animRef.current) cancelAnimationFrame(animRef.current);
    liveRef.current.tx = constrained.tx;
    liveRef.current.ty = constrained.ty;
    setTx(constrained.tx);
    setTy(constrained.ty);
  }, [constrainTranslation, svgHeight]);

  const handleMouseUp = useCallback(() => { 
    setIsDragging(false);
    dragRef.current = null; 
  }, []);

  // --- Touch event handlers ---
  const handleTouchStart = useCallback((e: React.TouchEvent<SVGSVGElement>) => {
    hasMovedRef.current = false;
    if (e.touches.length === 1) {
      const t = e.touches[0];
      touchRef.current = {
        startX: t.clientX,
        startY: t.clientY,
        startTx: liveRef.current.tx,
        startTy: liveRef.current.ty,
        startDistance: 0,
        startZoom: liveRef.current.zoom,
        midVx: 0,
        midVy: 0,
        moved: false
      };
    } else if (e.touches.length === 2) {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      const midX = (t1.clientX + t2.clientX) / 2;
      const midY = (t1.clientY + t2.clientY) / 2;
      const { vx, vy } = clientToViewbox(midX, midY);

      touchRef.current = {
        startX: 0,
        startY: 0,
        startTx: liveRef.current.tx,
        startTy: liveRef.current.ty,
        startDistance: dist,
        startZoom: liveRef.current.zoom,
        midVx: vx,
        midVy: vy,
        moved: true
      };
      hasMovedRef.current = true;
    }
  }, [clientToViewbox]);

  const handleTouchMove = useCallback((e: React.TouchEvent<SVGSVGElement>) => {
    if (!touchRef.current || !svgRef.current) return;

    if (e.touches.length === 1 && touchRef.current.startDistance === 0) {
      const t = e.touches[0];
      const rect = svgRef.current.getBoundingClientRect();
      const dx = (t.clientX - touchRef.current.startX) * (SVG_W / rect.width) / liveRef.current.zoom;
      const dy = (t.clientY - touchRef.current.startY) * (svgHeight / rect.height) / liveRef.current.zoom;
      
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
        touchRef.current.moved = true;
        hasMovedRef.current = true;
      }

      const newTx = touchRef.current.startTx + dx;
      const newTy = touchRef.current.startTy + dy;
      const constrained = constrainTranslation(newTx, newTy, liveRef.current.zoom);

      if (animRef.current) cancelAnimationFrame(animRef.current);
      liveRef.current.tx = constrained.tx;
      liveRef.current.ty = constrained.ty;
      setTx(constrained.tx);
      setTy(constrained.ty);
    } else if (e.touches.length === 2 && touchRef.current.startDistance > 0) {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      if (dist === 0) return;

      const factor = dist / touchRef.current.startDistance;
      const startZoom = touchRef.current.startZoom;
      const newZoom = Math.max(0.4, Math.min(12, startZoom * factor));

      const vx = touchRef.current.midVx;
      const vy = touchRef.current.midVy;
      const newTx = touchRef.current.startTx + vx * (1 / newZoom - 1 / startZoom);
      const newTy = touchRef.current.startTy + vy * (1 / newZoom - 1 / startZoom);
      const constrained = constrainTranslation(newTx, newTy, newZoom);

      if (animRef.current) cancelAnimationFrame(animRef.current);
      liveRef.current.zoom = newZoom;
      liveRef.current.tx = constrained.tx;
      liveRef.current.ty = constrained.ty;
      setZoom(newZoom);
      setTx(constrained.tx);
      setTy(constrained.ty);
    }
  }, [constrainTranslation, svgHeight]);

  const handleTouchEnd = useCallback((e: React.TouchEvent<SVGSVGElement>) => {
    if (e.touches.length === 1 && touchRef.current) {
      const t = e.touches[0];
      touchRef.current = {
        startX: t.clientX,
        startY: t.clientY,
        startTx: liveRef.current.tx,
        startTy: liveRef.current.ty,
        startDistance: 0,
        startZoom: liveRef.current.zoom,
        midVx: 0,
        midVy: 0,
        moved: touchRef.current.moved
      };
    } else if (e.touches.length === 0) {
      touchRef.current = null;
    }
  }, []);

  const handleResetZoom = useCallback(() => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    animateTo(fittedTx, fittedTy, fittedZoom);
  }, [animateTo, fittedTx, fittedTy, fittedZoom]);

  const handleCountryClick = useCallback((countryId: string, event: React.MouseEvent) => {
    // Ignore if we were dragging/panning/zooming
    if (hasMovedRef.current) return;
    if (!countryId) return;
    onCountryClick(countryId, event);
  }, [onCountryClick]);

  return (
    <div className="hexagon-map-wrapper">
      {showResetControl && <button
        onClick={handleResetZoom}
        className="map-reset-zoom"
        aria-label="Reset hex map"
        title="Reset Map Zoom"
      >
        <RefreshCw size={12} />
        <span>Reset Zoom</span>
      </button>}

      <svg
        ref={svgRef}
        viewBox={`0 0 ${SVG_W} ${svgHeight}`}
        className={`hexagon-map${isDragging ? ' hexagon-map--dragging' : ''}`}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
      >
        <g transform={`scale(${zoom}) translate(${tx}, ${ty})`}>
          {Object.entries(hexGridData).map(([countryId, dot]) => {
              const status = places[countryId]?.status || 'NONE';
              const isHovered = hoveredId === countryId;
              const isHighlighted = baseHighlighted === countryId || selectedCountry === countryId;
              const isSelected = status !== 'NONE';
              const tooltipLabel = getCountryTooltip?.(countryId) ?? `${dot.name}${isSelected ? ` - ${formatStatusLabel(status)}` : ''}`;
              const { cx, cy } = hexCenter(dot);

              return (
                <g key={countryId} data-country={countryId}>
                  <path
                    className="hexagon-map__country"
                    d={HEX_PATH}
                    role={onCountryKeySelect ? 'button' : undefined}
                    tabIndex={onCountryKeySelect ? 0 : undefined}
                    aria-label={onCountryKeySelect ? `Compare ${dot.name}` : undefined}
                    aria-description={onCountryKeySelect ? tooltipLabel : undefined}
                    aria-pressed={onCountryKeySelect ? selectedCountry === countryId : undefined}
                    onKeyDown={event => { if (onCountryKeySelect && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); hideMapTooltip(); onCountryKeySelect(countryId); } }}
                    onFocus={() => setFocusedId(countryId)}
                    onBlur={() => setFocusedId(null)}
                    transform={`translate(${cx}, ${cy})`}
                    fill={getCountryFill?.(countryId) ?? getFillColor(status, isHovered || isHighlighted, false, showVisited, showWishlist, showAvoid, showRevisit)}
                    stroke="var(--map-stroke)"
                    strokeWidth={0.8}
                  onMouseEnter={(e) => {
                    if (window.matchMedia('(hover: hover)').matches) {
                      setHoveredId(countryId);
                    }
                    showMapTooltip(tooltipLabel, e);
                  }}
                  onMouseMove={(e) => {
                    showMapTooltip(tooltipLabel, e);
                  }}
                  onMouseLeave={() => {
                    setHoveredId(null);
                    hideMapTooltip();
                  }}
                  onClick={(e) => handleCountryClick(countryId, e as unknown as React.MouseEvent)}
                />
                {showLabels && (
                  <text
                    className="hexagon-map__label"
                    x={cx}
                    y={cy}
                    textAnchor="middle"
                    dy=".35em"
                    fontSize="4.2"
                    fill="var(--text-primary)"
                    stroke="var(--bg-base-100)"
                    strokeWidth="0.8px"
                    paintOrder="stroke fill"
                  >
                    {countryId}
                  </text>
                )}
              </g>
            );
          })}
          {/* Fixed hit targets below, persistent selection outlines above every tile. */}
          <g className="hexagon-map__highlights" aria-hidden="true">
            {[...new Set([hoveredId, focusedId, selectedCountry, baseHighlighted])].map(countryId => {
              if (!countryId || !hexGridData[countryId]) return null;
              const { cx, cy } = hexCenter(hexGridData[countryId]);
              const selected = countryId === selectedCountry || countryId === baseHighlighted;
              return <path key={countryId} data-highlight={countryId} d={HEX_PATH}
                className={`hexagon-map__outline${selected ? ' hexagon-map__outline--selected' : ''}`}
                transform={`translate(${cx}, ${cy})`} vectorEffect="non-scaling-stroke" />;
            })}
          </g>
        </g>
      </svg>
    </div>
  );
};

export const HexagonMap = memo(HexagonMapBase);
