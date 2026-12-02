"use client";
import { CardCarousel, CardCarouselItem, GradientCard, Icon } from "@projectx/ui";

const BALKEN = [18, 26, 22, 34, 41, 38, 52, 60, 57, 70, 78, 74, 88, 96];

export default function Demo() {
  return (
    <CardCarousel effect="dust" aria-label="Metingen" defaultIndex={2}>
      <CardCarouselItem>
        <GradientCard tone="amber" label="Koffiebranding" sublabel="Batch 27" icon={<Icon name="flask" size={17} />} value="212" unit="°C" footer="Eerste kraak over 1:40">
          <svg viewBox="0 0 140 60" aria-hidden="true">
            {BALKEN.map((h, i) => (
              <rect key={i} x={i * 10 + 1} y={60 - h * 0.6} width="7" height={h * 0.6} rx="2" fill="currentColor" opacity={0.35 + (i / BALKEN.length) * 0.65} />
            ))}
          </svg>
        </GradientCard>
      </CardCarouselItem>
      <CardCarouselItem>
        <GradientCard tone="blue" label="Surfverslag" sublabel="Noordzee · Knokke" icon={<Icon name="globe" size={17} />} value="2,8" unit="m" footer="Deining uit het noordwesten, 11 s">
          <svg viewBox="0 0 140 60" aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round">
            <path d="M0 38 C 18 18, 32 18, 46 34 S 76 52, 94 30 S 124 12, 140 26" strokeWidth="3" />
            <path d="M0 50 C 20 36, 34 38, 50 46 S 80 58, 100 44 S 126 34, 140 42" strokeWidth="2" opacity=".5" />
          </svg>
        </GradientCard>
      </CardCarouselItem>
      <CardCarouselItem>
        <GradientCard tone="red" label="Hartslag" sublabel="Intervaltraining" icon={<Icon name="heart" size={17} />} value="142" unit="bpm" footer="Zone 4 · 12 min">
          <svg viewBox="0 0 140 60" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
            <path d="M0 36 H28 L34 30 L40 36 H52 L58 8 L66 54 L72 36 H92 L98 28 L104 36 H140" />
          </svg>
        </GradientCard>
      </CardCarouselItem>
      <CardCarouselItem>
        <GradientCard tone="violet" label="Weer" sublabel="Brussel · zonnig" icon={<Icon name="sun" size={17} />} value="27°" footer="Min 16° · max 29°" />
      </CardCarouselItem>
    </CardCarousel>
  );
}
