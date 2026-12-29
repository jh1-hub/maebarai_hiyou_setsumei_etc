import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, ZoomIn, ZoomOut } from 'lucide-react';

interface AutoFitContainerProps {
  /** Minimum natural width (px) that should fit cleanly before shrinking */
  minWidth?: number;
  children: React.ReactNode;
  className?: string;
}

/**
 * Automatically shrinks wide content so the entire layout fits horizontally
 * inside narrow viewports without cutting off text. Users can freely switch
 * to 100% / zoomed-in mode with horizontal scrolling at any time.
 */
export const AutoFitContainer: React.FC<AutoFitContainerProps> = ({
  minWidth = 520,
  children,
  className = '',
}) => {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  const [mode, setMode] = useState<'fit' | 'zoom'>('fit');
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [fitScale, setFitScale] = useState<number>(1);
  const [containerW, setContainerW] = useState<number>(minWidth);
  const [naturalHeight, setNaturalHeight] = useState<number | null>(null);
  const [needsShrink, setNeedsShrink] = useState<boolean>(false);

  const measure = useCallback(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    const availW = outer.clientWidth;
    if (availW <= 0) return;

    setContainerW(availW);
    const targetW = Math.max(minWidth, inner.scrollWidth);
    const shouldShrink = availW < minWidth || availW < targetW - 2;
    setNeedsShrink(shouldShrink);

    const computedFit = shouldShrink ? Math.max(0.45, Math.min(1, availW / targetW)) : 1;
    setFitScale(computedFit);
    setNaturalHeight(inner.offsetHeight);
  }, [minWidth]);

  useLayoutEffect(() => {
    measure();
  }, [measure, children, mode, zoomScale]);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    const ro = new ResizeObserver(() => {
      measure();
    });
    ro.observe(outer);
    ro.observe(inner);

    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [measure]);

  const activeScale = mode === 'fit' ? fitScale : zoomScale;
  const isScaled = activeScale < 0.999 || activeScale > 1.001;
  const showControls = needsShrink || mode === 'zoom';
  const zoomBaseW = Math.max(minWidth, containerW);

  return (
    <div className={`relative ${className}`}>
      {showControls && (
        <div className="flex items-center justify-end gap-1.5 px-3 py-1.5 bg-slate-50 border-b border-slate-200 text-[11px]">
          {mode === 'fit' ? (
            <>
              <span className="text-slate-500 tabular-nums mr-1">
                全体表示中（{Math.round(fitScale * 100)}%）
              </span>
              <button
                type="button"
                onClick={() => {
                  setMode('zoom');
                  setZoomScale(1);
                }}
                className="h-7 px-2.5 inline-flex items-center gap-1 font-bold text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded cursor-pointer whitespace-nowrap"
              >
                <Maximize2 className="w-3 h-3" aria-hidden="true" />
                <span>拡大表示</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setZoomScale((z) => Math.max(0.6, +(z - 0.15).toFixed(2)))}
                className="h-7 px-2 inline-flex items-center text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded cursor-pointer"
                aria-label="縮小"
              >
                <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <span className="font-mono tabular-nums text-slate-700 min-w-[3rem] text-center">
                {Math.round(zoomScale * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoomScale((z) => Math.min(1.8, +(z + 0.15).toFixed(2)))}
                className="h-7 px-2 inline-flex items-center text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded cursor-pointer"
                aria-label="拡大"
              >
                <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('fit');
                  setZoomScale(1);
                }}
                className="h-7 px-2.5 inline-flex items-center gap-1 font-bold text-white bg-slate-900 hover:bg-slate-800 rounded cursor-pointer whitespace-nowrap ml-1"
              >
                <Minimize2 className="w-3 h-3" aria-hidden="true" />
                <span>全体に戻す</span>
              </button>
            </>
          )}
        </div>
      )}

      <div
        ref={outerRef}
        className={`w-full ${mode === 'zoom' ? 'overflow-x-auto' : 'overflow-hidden'}`}
      >
        <div
          style={
            isScaled && naturalHeight !== null
              ? {
                  height: `${Math.ceil(naturalHeight * activeScale)}px`,
                  width:
                    mode === 'zoom'
                      ? `${Math.ceil(zoomBaseW * activeScale)}px`
                      : '100%',
                }
              : undefined
          }
        >
          <div
            ref={innerRef}
            style={{
              width:
                mode === 'fit' && needsShrink
                  ? `${minWidth}px`
                  : mode === 'zoom'
                  ? `${zoomBaseW}px`
                  : '100%',
              transform: isScaled ? `scale(${activeScale})` : undefined,
              transformOrigin: 'top left',
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
