import { useState } from 'react';
import { Package } from 'lucide-react';
import type { Listing } from '../types/marketplace';

interface ListingArtworkProps {
  listing: Pick<Listing, 'name' | 'category' | 'imageUrl' | 'illustrationKey'>;
  className?: string;
  imageClassName?: string;
}

function EditorialIllustration({
  illustrationKey,
  category,
}: {
  illustrationKey?: Listing['illustrationKey'];
  category: string;
}) {
  switch (illustrationKey) {
    case 'smartphone':
      return (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#17152F] via-[#241F4C] to-[#110F24] p-6">
          <div className="absolute -right-8 -top-8 h-36 w-36 rounded-full bg-[#A78BFA]/25 blur-xl" />
          <div className="absolute -bottom-8 -left-8 h-32 w-32 rounded-full bg-[#FF6B8A]/25 blur-xl" />
          <svg viewBox="0 0 220 165" className="h-full max-h-44 w-auto drop-shadow-2xl">
            <rect
              x="68"
              y="12"
              width="84"
              height="141"
              rx="16"
              fill="#F8F5FF"
              stroke="#A78BFA"
              strokeWidth="2.5"
            />
            <rect x="75" y="21" width="70" height="123" rx="11" fill="#17152F" />
            <rect x="96" y="26" width="28" height="6" rx="3" fill="#352F66" />
            <circle cx="110" cy="76" r="22" fill="#A78BFA" fillOpacity="0.22" />
            <circle cx="110" cy="76" r="11" fill="#A78BFA" />
            <rect x="86" y="112" width="48" height="6" rx="3" fill="#F8F5FF" fillOpacity="0.65" />
            <rect x="94" y="124" width="32" height="4" rx="2" fill="#FF6B8A" />
          </svg>
        </div>
      );

    case 'jacket':
      return (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#EDE7FF] via-[#F8F5FF] to-[#E2D9FF] p-6">
          <div className="absolute right-6 top-6 h-20 w-20 rounded-full border border-[#A78BFA]/35" />
          <svg viewBox="0 0 220 165" className="h-full max-h-44 w-auto">
            <path
              d="M72 30 L94 22 L110 34 L126 22 L148 30 L172 64 L154 78 L146 62 L146 138 L74 138 L74 62 L66 78 L48 64 Z"
              fill="#17152F"
              stroke="#FF6B8A"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <line x1="110" y1="34" x2="110" y2="138" stroke="#A78BFA" strokeWidth="2.5" />
            <rect x="82" y="88" width="18" height="22" rx="3" fill="#26224C" stroke="#F8F5FF" strokeOpacity="0.4" />
            <rect x="120" y="88" width="18" height="22" rx="3" fill="#26224C" stroke="#F8F5FF" strokeOpacity="0.4" />
            <circle cx="110" cy="52" r="3" fill="#FF6B8A" />
          </svg>
        </div>
      );

    case 'bicycle':
      return (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#17152F] to-[#272252] p-6">
          <div className="absolute left-6 top-6 h-12 w-12 rounded-xl border border-[#A78BFA]/30" />
          <svg viewBox="0 0 220 165" className="h-full max-h-44 w-auto">
            <circle cx="62" cy="110" r="32" fill="none" stroke="#F8F5FF" strokeWidth="4" />
            <circle cx="62" cy="110" r="6" fill="#FF6B8A" />
            <circle cx="158" cy="110" r="32" fill="none" stroke="#F8F5FF" strokeWidth="4" />
            <circle cx="158" cy="110" r="6" fill="#FF6B8A" />
            <path
              d="M62 110 L98 110 L132 64 L88 64 Z M98 110 L88 64 M132 64 L158 110 M132 64 L142 48 L156 48"
              fill="none"
              stroke="#A78BFA"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <line x1="78" y1="54" x2="98" y2="54" stroke="#FF6B8A" strokeWidth="5" strokeLinecap="round" />
          </svg>
        </div>
      );

    case 'guitar':
      return (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#F8F5FF] to-[#E5DBFF] p-6">
          <svg viewBox="0 0 220 165" className="h-full max-h-44 w-auto">
            <ellipse cx="110" cy="108" rx="44" ry="38" fill="#FF6B8A" />
            <ellipse cx="110" cy="76" rx="30" ry="26" fill="#FF6B8A" />
            <circle cx="110" cy="88" r="14" fill="#17152F" stroke="#F8F5FF" strokeWidth="2.5" />
            <rect x="104" y="14" width="12" height="58" rx="3" fill="#17152F" />
            <rect x="100" y="10" width="20" height="14" rx="3" fill="#A78BFA" />
            <rect x="96" y="114" width="28" height="6" rx="2" fill="#17152F" />
            <line x1="107" y1="24" x2="107" y2="114" stroke="#F8F5FF" strokeOpacity="0.7" strokeWidth="1" />
            <line x1="110" y1="24" x2="110" y2="114" stroke="#F8F5FF" strokeOpacity="0.7" strokeWidth="1" />
            <line x1="113" y1="24" x2="113" y2="114" stroke="#F8F5FF" strokeOpacity="0.7" strokeWidth="1" />
          </svg>
        </div>
      );

    case 'espresso':
      return (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#17152F] to-[#2B2559] p-6">
          <svg viewBox="0 0 220 165" className="h-full max-h-44 w-auto">
            <rect x="74" y="126" width="72" height="14" rx="4" fill="#F8F5FF" />
            <rect x="96" y="54" width="28" height="72" rx="4" fill="#A78BFA" />
            <rect x="84" y="42" width="52" height="18" rx="6" fill="#F8F5FF" />
            <path d="M110 42 L152 24" stroke="#FF6B8A" strokeWidth="6" strokeLinecap="round" />
            <circle cx="154" cy="23" r="6" fill="#FF6B8A" />
            <rect x="98" y="98" width="24" height="22" rx="3" fill="#17152F" />
          </svg>
        </div>
      );

    default:
      return (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#EDE7FF] via-[#F8F5FF] to-[#FFE4EC] p-6">
          <svg viewBox="0 0 220 165" className="h-full max-h-44 w-auto">
            <rect x="36" y="28" width="148" height="108" rx="14" fill="#17152F" />
            <rect x="48" y="42" width="60" height="44" rx="8" fill="#A78BFA" />
            <circle cx="144" cy="64" r="22" fill="#FF6B8A" />
            <rect x="48" y="98" width="124" height="8" rx="4" fill="#F8F5FF" fillOpacity="0.7" />
            <rect x="48" y="114" width="84" height="8" rx="4" fill="#F8F5FF" fillOpacity="0.35" />
          </svg>
          <span className="sr-only">{category}</span>
        </div>
      );
  }
}

export function ListingArtwork({
  listing,
  className = '',
  imageClassName = '',
}: ListingArtworkProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (listing.imageUrl && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#EDE7FF] ${className}`}>
        <img
          src={listing.imageUrl}
          alt={listing.name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className={`h-full w-full object-cover ${imageClassName}`}
        />
      </div>
    );
  }

  if (listing.illustrationKey && !imgFailed) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <div className={`h-full w-full ${imageClassName}`}>
          <EditorialIllustration
            illustrationKey={listing.illustrationKey}
            category={listing.category}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col items-center justify-center gap-2 overflow-hidden bg-gradient-to-br from-[#EDE7FF] to-[#F8F5FF] p-6 text-center text-[#211D38] ${className}`}
    >
      <Package className="h-8 w-8 text-[#211D38]/45" />
      <p className="line-clamp-2 text-xs font-medium text-[#211D38]/70">
        {listing.name}
      </p>
    </div>
  );
}
