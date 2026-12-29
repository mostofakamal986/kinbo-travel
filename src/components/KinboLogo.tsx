import { useState } from 'react';

interface KinboLogoProps {
  compactOnMobile?: boolean;
  size?: 'sm' | 'md';
}

const LOGO_ASSET_PATH = '/assets/aistudio/Gemini_Generated_Image_aea0fd8628cd315d_d6148440.png';

export function KinboLogo({ compactOnMobile = false, size = 'md' }: KinboLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const circleSize = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9 md:h-10 md:w-10';
  const imgSize = size === 'sm' ? 'h-6 w-6' : 'h-7 w-7 md:h-8 md:w-8';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <span
        className={`${circleSize} rounded-full bg-[#DFECDF] flex items-center justify-center shrink-0 overflow-hidden transition-transform duration-200 group-hover:scale-105`}
      >
        {!imgFailed ? (
          <img
            src={LOGO_ASSET_PATH}
            alt="Kinbo Travel leaf paper plane emblem"
            onError={() => setImgFailed(true)}
            className={`${imgSize} object-contain mix-blend-multiply`}
          />
        ) : (
          <svg
            viewBox="0 0 36 36"
            className={`${imgSize}`}
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M6 17.5L30 7L22.5 28.5L16.5 20.5L6 17.5Z"
              stroke="#0C1911"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M30 7L16.5 20.5L15 27.5L19.5 23.5"
              stroke="#0C1911"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M15.2 21.8C15.5 17.2 19.2 14.8 22.8 14.5C22.4 18.4 19.8 21.4 15.2 21.8Z"
              fill="#BDD634"
              stroke="#0C1911"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </span>
      <span
        className={`font-display font-extrabold tracking-tight text-[#0C1911] whitespace-nowrap ${
          compactOnMobile ? 'text-[16px] sm:text-[18px]' : 'text-[18px]'
        }`}
      >
        Kinbo Travel
      </span>
    </span>
  );
}
