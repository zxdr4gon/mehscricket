import { useEffect, useRef, useState } from 'react';
import { TEAM } from '../../config/team';
import type { PlayerCardModel } from '../../domain/cricket/playerCard';
import { CARD_HEIGHT, CARD_WIDTH } from '../../domain/cricket/playerCardLayout';
import { drawPlayerCard, type CardImages } from './drawPlayerCard';

/** Loads an image for the card. Returns null until it loads, and on any failure (silent fallback). */
function useLoadedImage(src: string | null): HTMLImageElement | null {
  // Keeps the image together with the source it belongs to, so a new source never shows an old image.
  const [loaded, setLoaded] = useState<{ src: string; image: HTMLImageElement } | null>(null);

  useEffect(() => {
    if (!src) return;
    let cancelled = false;
    const image = new Image();
    // Anonymous cross-origin access lets the canvas be exported. A host that refuses it fails here,
    // or the export throws later, and the card falls back to initials.
    image.crossOrigin = 'anonymous';
    image.onload = () => {
      if (!cancelled) setLoaded({ src, image });
    };
    image.onerror = () => {};
    image.src = src;
    return () => {
      cancelled = true;
    };
  }, [src]);

  return src && loaded?.src === src ? loaded.image : null;
}

function slug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function toPng(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob), 'image/png');
    } catch {
      // A canvas that cannot be exported (a photo from a host that refuses cross-origin access)
      // throws here. The caller then exports the initials version.
      resolve(null);
    }
  });
}

interface PlayerCardPreviewProps {
  model: PlayerCardModel;
}

export function PlayerCardPreview({ model }: PlayerCardPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const photo = useLoadedImage(model.photoUrl);
  const logo = useLoadedImage(TEAM.logoSrc);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let cancelled = false;
    void (async () => {
      await document.fonts?.ready;
      if (!cancelled) drawPlayerCard(ctx, model, { photo, logo });
    })();
    return () => {
      cancelled = true;
    };
  }, [model, photo, logo]);

  async function download() {
    await document.fonts?.ready;
    const attempts: CardImages[] = [{ photo, logo }, { photo: null, logo }];
    let blob: Blob | null = null;
    for (const images of attempts) {
      // A new canvas for each attempt: once a cross-origin photo is drawn, the canvas cannot be exported.
      const canvas = document.createElement('canvas');
      canvas.width = CARD_WIDTH;
      canvas.height = CARD_HEIGHT;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      drawPlayerCard(ctx, model, images);
      blob = await toPng(canvas);
      if (blob) break;
    }
    if (!blob) return;

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${slug(model.name) || 'player'}-blue-demon-card.png`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="card-preview">
      <canvas
        ref={canvasRef}
        className="card-canvas"
        width={CARD_WIDTH}
        height={CARD_HEIGHT}
        role="img"
        aria-label={model.name ? `Player card for ${model.name}` : 'Player card'}
      />
      <button type="button" className="card-download" onClick={() => void download()}>
        Download PNG
      </button>
    </div>
  );
}
