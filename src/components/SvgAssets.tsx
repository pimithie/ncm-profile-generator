import React from 'react';
import { FrameConfig } from '../types';

export const SvgRing = ({ config, className = "" }: { config: FrameConfig, className?: string }) => {
  const { ringType, colors, animation } = config;
  const gradId = `grad-${Math.random().toString(36).substr(2, 9)}`;
  
  let animClass = "";
  if (animation === 'spin-slow') animClass = "animate-[spin_20s_linear_infinite]";
  if (animation === 'spin-reverse') animClass = "animate-[spin_20s_linear_infinite_reverse]";
  if (animation === 'pulse') animClass = "animate-[pulse_3s_ease-in-out_infinite]";

  return (
    <svg viewBox="0 0 100 100" className={`w-full h-full drop-shadow-lg ${animClass} ${className}`}>
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={colors[0] || '#a8a2ff'} />
          <stop offset="50%" stopColor={colors[1] || '#c084fc'} />
          <stop offset="100%" stopColor={colors[2] || '#ffbdf0'} />
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      {/* Decorative Stars */}
      <g filter="url(#glow)">
        <path d="M 15 25 L 17 30 L 22 32 L 17 34 L 15 39 L 13 34 L 8 32 L 13 30 Z" fill={colors[0] || "#ffe4a0"} />
        <path d="M 85 75 L 87 80 L 92 82 L 87 84 L 85 89 L 83 84 L 78 82 L 83 80 Z" transform="scale(0.7) translate(30, 30)" fill={colors[2] || "#a8a2ff"} />
      </g>
      
      {ringType === 'solid-glow' && (
        <>
          <circle cx="50" cy="50" r="45" fill="none" stroke={`url(#${gradId})`} strokeWidth="1.5" filter="url(#glow)" opacity="0.8" />
          <circle cx="50" cy="50" r="43" fill="none" stroke={`url(#${gradId})`} strokeWidth="2.5" />
          <circle cx="50" cy="50" r="40" fill="none" stroke={`url(#${gradId})`} strokeWidth="1" strokeDasharray="4 4" opacity="0.8" />
        </>
      )}
      
      {ringType === 'dashed-spin' && (
        <>
          <circle cx="50" cy="50" r="45" fill="none" stroke={`url(#${gradId})`} strokeWidth="2" strokeDasharray="10 10" className="animate-[spin_10s_linear_infinite]" />
          <circle cx="50" cy="50" r="42" fill="none" stroke={`url(#${gradId})`} strokeWidth="3" strokeDasharray="20 10" className="animate-[spin_15s_linear_infinite_reverse]" />
          <circle cx="50" cy="50" r="39" fill="none" stroke={`url(#${gradId})`} strokeWidth="1" opacity="0.5" />
        </>
      )}
      
      {ringType === 'double-ring' && (
        <>
          <circle cx="50" cy="50" r="45" fill="none" stroke={`url(#${gradId})`} strokeWidth="1" opacity="0.6" />
          <circle cx="50" cy="50" r="42" fill="none" stroke={`url(#${gradId})`} strokeWidth="2.5" filter="url(#glow)" />
          <circle cx="50" cy="50" r="39" fill="none" stroke={`url(#${gradId})`} strokeWidth="1" opacity="0.6" />
        </>
      )}
      
      {ringType === 'particles' && (
        <>
          <circle cx="50" cy="50" r="45" fill="none" stroke={`url(#${gradId})`} strokeWidth="3" strokeDasharray="2 15" strokeLinecap="round" filter="url(#glow)" />
          <circle cx="50" cy="50" r="41" fill="none" stroke={`url(#${gradId})`} strokeWidth="2" strokeDasharray="1 20" strokeLinecap="round" />
          <circle cx="50" cy="50" r="43" fill="none" stroke={`url(#${gradId})`} strokeWidth="1" opacity="0.3" />
        </>
      )}
    </svg>
  );
};

export const SvgPendant = ({ config, className = "" }: { config: FrameConfig, className?: string }) => {
  const { pendantType, colors } = config;
  const mainColor = colors[1] || '#c084fc';
  const accentColor = colors[0] || '#a8a2ff';
  
  return (
    <svg viewBox="0 0 100 100" className={`w-full h-full drop-shadow-lg ${className}`}>
      {pendantType === 'bunny' && (
        <g>
          <ellipse cx="35" cy="30" rx="10" ry="26" fill="#fff" stroke={mainColor} strokeWidth="3" transform="rotate(-15 35 30)" />
          <ellipse cx="65" cy="30" rx="10" ry="26" fill="#fff" stroke={mainColor} strokeWidth="3" transform="rotate(15 65 30)" />
          <ellipse cx="35" cy="30" rx="4" ry="16" fill={mainColor} transform="rotate(-15 35 30)" />
          <ellipse cx="65" cy="30" rx="4" ry="16" fill={mainColor} transform="rotate(15 65 30)" />
          <circle cx="50" cy="65" r="30" fill="#fff" stroke={mainColor} strokeWidth="3" />
          <circle cx="38" cy="60" r="3.5" fill="#4a4a4a" />
          <circle cx="62" cy="60" r="3.5" fill="#4a4a4a" />
          <ellipse cx="28" cy="68" rx="5" ry="3" fill={mainColor} opacity="0.8" />
          <ellipse cx="72" cy="68" rx="5" ry="3" fill={mainColor} opacity="0.8" />
          <path d="M 46 68 Q 50 72 54 68" fill="none" stroke="#4a4a4a" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
      
      {pendantType === 'cat' && (
        <g>
          <polygon points="20,50 30,15 50,40" fill="#fff" stroke={mainColor} strokeWidth="3" strokeLinejoin="round"/>
          <polygon points="80,50 70,15 50,40" fill="#fff" stroke={mainColor} strokeWidth="3" strokeLinejoin="round"/>
          <polygon points="25,45 30,25 45,40" fill={mainColor} opacity="0.5"/>
          <polygon points="75,45 70,25 55,40" fill={mainColor} opacity="0.5"/>
          <circle cx="50" cy="60" r="32" fill="#fff" stroke={mainColor} strokeWidth="3" />
          <path d="M 35 55 Q 40 50 45 55" fill="none" stroke="#4a4a4a" strokeWidth="3" strokeLinecap="round"/>
          <path d="M 65 55 Q 60 50 55 55" fill="none" stroke="#4a4a4a" strokeWidth="3" strokeLinecap="round"/>
          <path d="M 46 65 L 50 68 L 54 65" fill="none" stroke="#4a4a4a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <line x1="15" y1="60" x2="25" y2="62" stroke="#4a4a4a" strokeWidth="2" strokeLinecap="round"/>
          <line x1="12" y1="68" x2="23" y2="66" stroke="#4a4a4a" strokeWidth="2" strokeLinecap="round"/>
          <line x1="85" y1="60" x2="75" y2="62" stroke="#4a4a4a" strokeWidth="2" strokeLinecap="round"/>
          <line x1="88" y1="68" x2="77" y2="66" stroke="#4a4a4a" strokeWidth="2" strokeLinecap="round"/>
        </g>
      )}

      {pendantType === 'crown' && (
        <g>
          <path d="M 15 80 L 10 30 L 35 55 L 50 15 L 65 55 L 90 30 L 85 80 Z" fill={accentColor} stroke={mainColor} strokeWidth="3" strokeLinejoin="round"/>
          <rect x="15" y="80" width="70" height="10" rx="5" fill={mainColor} />
          <circle cx="10" cy="30" r="6" fill="#fff" stroke={mainColor} strokeWidth="2"/>
          <circle cx="50" cy="15" r="8" fill="#fff" stroke={mainColor} strokeWidth="2"/>
          <circle cx="90" cy="30" r="6" fill="#fff" stroke={mainColor} strokeWidth="2"/>
          <circle cx="50" cy="55" r="5" fill="#fff" />
          <circle cx="30" cy="65" r="4" fill="#fff" />
          <circle cx="70" cy="65" r="4" fill="#fff" />
        </g>
      )}

      {pendantType === 'star' && (
        <g>
          <path d="M 50 5 Q 50 50 95 50 Q 50 50 50 95 Q 50 50 5 50 Q 50 50 50 5 Z" fill={accentColor} stroke={mainColor} strokeWidth="3" strokeLinejoin="round"/>
          <path d="M 50 25 Q 50 50 75 50 Q 50 50 50 75 Q 50 50 25 50 Q 50 50 50 25 Z" fill="#fff" opacity="0.8"/>
          <circle cx="50" cy="50" r="8" fill={mainColor} />
          <circle cx="20" cy="20" r="3" fill={mainColor} />
          <circle cx="80" cy="80" r="4" fill={accentColor} />
          <circle cx="85" cy="25" r="2" fill={mainColor} />
        </g>
      )}

      {pendantType === 'leaf' && (
        <g>
          <path d="M 15 85 Q 5 40 50 10 Q 95 40 85 85 Q 50 95 15 85 Z" fill={accentColor} stroke={mainColor} strokeWidth="3" strokeLinejoin="round"/>
          <path d="M 50 10 Q 40 50 15 85" fill="none" stroke={mainColor} strokeWidth="3" strokeLinecap="round"/>
          <path d="M 45 35 Q 60 30 75 25" fill="none" stroke={mainColor} strokeWidth="2" strokeLinecap="round"/>
          <path d="M 40 55 Q 65 55 80 50" fill="none" stroke={mainColor} strokeWidth="2" strokeLinecap="round"/>
          <path d="M 30 70 Q 50 75 65 80" fill="none" stroke={mainColor} strokeWidth="2" strokeLinecap="round"/>
        </g>
      )}

      {pendantType === 'cybereye' && (
        <g>
          <circle cx="50" cy="50" r="42" fill="#111" stroke={mainColor} strokeWidth="4"/>
          <circle cx="50" cy="50" r="30" fill="none" stroke={accentColor} strokeWidth="2" strokeDasharray="5 5" className="animate-[spin_10s_linear_infinite]"/>
          <circle cx="50" cy="50" r="15" fill={mainColor} />
          <circle cx="55" cy="45" r="4" fill="#fff" />
          <path d="M 8 50 L 25 50 M 75 50 L 92 50 M 50 8 L 50 25 M 50 75 L 50 92" stroke={mainColor} strokeWidth="4" strokeLinecap="round"/>
          <path d="M 20 20 L 35 35 M 80 80 L 65 65 M 80 20 L 65 35 M 20 80 L 35 65" stroke={accentColor} strokeWidth="2" strokeLinecap="round"/>
        </g>
      )}

      {pendantType === 'diamond' && (
        <g>
          <polygon points="50,5 95,50 50,95 5,50" fill={accentColor} stroke={mainColor} strokeWidth="4" strokeLinejoin="round"/>
          <polygon points="50,15 80,50 50,85 20,50" fill="#fff" opacity="0.6"/>
          <polygon points="50,25 65,50 50,75 35,50" fill={mainColor} opacity="0.8"/>
          <line x1="50" y1="5" x2="50" y2="95" stroke={mainColor} strokeWidth="2" opacity="0.5"/>
          <line x1="5" y1="50" x2="95" y2="50" stroke={mainColor} strokeWidth="2" opacity="0.5"/>
        </g>
      )}
    </svg>
  );
};
