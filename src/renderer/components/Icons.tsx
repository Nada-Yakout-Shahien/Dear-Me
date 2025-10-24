import React from 'react';
import { motion } from 'framer-motion';

interface IconProps {
  className?: string;
  size?: number;
  color?: string;
  animate?: boolean;
}

// Cute heart icon with sparkles
export function HeartIcon({ className = '', size = 24, color = 'currentColor', animate = false }: IconProps) {
  const icon = (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      <path 
        d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" 
        fill={color} 
      />
      <circle cx="8" cy="5" r="1" fill={color} opacity="0.5" />
      <circle cx="18" cy="8" r="0.5" fill={color} opacity="0.7" />
      <circle cx="6" cy="10" r="0.5" fill={color} opacity="0.6" />
    </svg>
  );

  if (animate) {
    return (
      <motion.div
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      >
        {icon}
      </motion.div>
    );
  }

  return icon;
}

// Cute envelope icon
export function EnvelopeIcon({ className = '', size = 24, color = 'currentColor' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      <rect x="2" y="6" width="20" height="12" rx="2" fill={color} opacity="0.9" />
      <path d="M2 8l10 5 10-5" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="12" cy="12" r="1.5" fill="white" opacity="0.8" />
    </svg>
  );
}

// Cute star icon
export function StarIcon({ className = '', size = 24, color = 'currentColor', animate = false }: IconProps) {
  const icon = (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      <path 
        d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" 
        fill={color}
      />
      <circle cx="12" cy="12" r="2" fill="white" opacity="0.5" />
    </svg>
  );

  if (animate) {
    return (
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
      >
        {icon}
      </motion.div>
    );
  }

  return icon;
}

// Cute calendar icon
export function CalendarIcon({ className = '', size = 24, color = 'currentColor' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      <rect x="3" y="6" width="18" height="15" rx="2" fill={color} opacity="0.9" />
      <rect x="3" y="6" width="18" height="4" fill={color} />
      <rect x="7" y="3" width="2" height="4" rx="1" fill={color} />
      <rect x="15" y="3" width="2" height="4" rx="1" fill={color} />
      <circle cx="8" cy="15" r="1" fill="white" opacity="0.8" />
      <circle cx="12" cy="15" r="1" fill="white" opacity="0.8" />
      <circle cx="16" cy="15" r="1" fill="white" opacity="0.8" />
    </svg>
  );
}

// Cute lock icon (friendly, not scary)
export function LockIcon({ className = '', size = 24, color = 'currentColor' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      <rect x="5" y="11" width="14" height="10" rx="2" fill={color} opacity="0.9" />
      <path d="M7 11V7a5 5 0 1110 0v4" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <circle cx="12" cy="15" r="1" fill="white" />
      <path d="M12 15v3" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

// Cute pen/quill icon
export function PenIcon({ className = '', size = 24, color = 'currentColor', animate = false }: IconProps) {
  const icon = (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      <path 
        d="M17 3a2.85 2.83 0 114 4L7.5 20.5 2 22l1.5-5.5L17 3z" 
        fill={color} 
        opacity="0.9"
      />
      <path d="M15 5l4 4" stroke="white" strokeWidth="1" strokeLinecap="round" />
      <circle cx="18" cy="6" r="0.5" fill={color} />
      <circle cx="20" cy="4" r="0.5" fill={color} opacity="0.6" />
    </svg>
  );

  if (animate) {
    return (
      <motion.div
        animate={{ x: [0, 2, 0] }}
        transition={{ duration: 1, repeat: Infinity }}
      >
        {icon}
      </motion.div>
    );
  }

  return icon;
}

// Cute settings/gear icon (flower-shaped)
export function SettingsIcon({ className = '', size = 24, color = 'currentColor' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      <path 
        d="M12 8a4 4 0 100 8 4 4 0 000-8z" 
        fill={color}
      />
      {[0, 45, 90, 135, 180, 225, 270, 315].map(angle => (
        <circle 
          key={angle}
          cx={12 + 6 * Math.cos((angle * Math.PI) / 180)}
          cy={12 + 6 * Math.sin((angle * Math.PI) / 180)}
          r="2"
          fill={color}
          opacity="0.7"
        />
      ))}
      <circle cx="12" cy="12" r="2" fill="white" opacity="0.8" />
    </svg>
  );
}

// Cute inbox icon
export function InboxIcon({ className = '', size = 24, color = 'currentColor' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      <path 
        d="M4 8h16v10a2 2 0 01-2 2H6a2 2 0 01-2-2V8z" 
        fill={color} 
        opacity="0.9"
      />
      <path d="M4 8l8-4 8 4" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <path d="M8 12h8" stroke="white" strokeWidth="1.5" strokeLinecap="round" opacity="0.8" />
      <circle cx="12" cy="16" r="1" fill="white" opacity="0.6" />
    </svg>
  );
}

// Moon icon for dark mode
export function MoonIcon({ className = '', size = 24, color = 'currentColor' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      <path 
        d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" 
        fill={color}
      />
      <circle cx="15" cy="9" r="1" fill="white" opacity="0.6" />
      <circle cx="17" cy="12" r="0.5" fill="white" opacity="0.4" />
      <circle cx="13" cy="14" r="0.5" fill="white" opacity="0.5" />
    </svg>
  );
}

// Sun icon for light mode
export function SunIcon({ className = '', size = 24, color = 'currentColor', animate = false }: IconProps) {
  const icon = (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      <circle cx="12" cy="12" r="5" fill={color} />
      <path d="M12 1v6M12 17v6M4.22 4.22l4.24 4.24M15.54 15.54l4.24 4.24M1 12h6M17 12h6M4.22 19.78l4.24-4.24M15.54 8.46l4.24-4.24" 
        stroke={color} 
        strokeWidth="2" 
        strokeLinecap="round"
      />
    </svg>
  );

  if (animate) {
    return (
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
      >
        {icon}
      </motion.div>
    );
  }

  return icon;
}

// Language icon
export function LanguageIcon({ className = '', size = 24, color = 'currentColor' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      <circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2" />
      <path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" 
        stroke={color} 
        strokeWidth="2"
      />
      <circle cx="12" cy="12" r="2" fill={color} />
    </svg>
  );
}

// Cute tag icon
export function TagIcon({ className = '', size = 24, color = 'currentColor' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      <path 
        d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z" 
        fill={color}
        opacity="0.9"
      />
      <circle cx="7" cy="7" r="1.5" fill="white" opacity="0.8" />
      <circle cx="11" cy="11" r="0.5" fill="white" opacity="0.6" />
    </svg>
  );
}

// Cute crown icon (replacing sparkles)
export function CrownIcon({ className = '', size = 24, color = 'currentColor', animate = false }: IconProps) {
  const icon = (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      {/* Crown shape */}
      <path 
        d="M3 18h18v2a1 1 0 01-1 1H4a1 1 0 01-1-1v-2z" 
        fill={color} 
        opacity="0.9"
      />
      <path 
        d="M3 10l3 4 3-2 3 2 3-2 3 4V18H3V10z" 
        fill={color}
        opacity="0.8"
      />
      <circle cx="6" cy="9" r="1.5" fill={color} />
      <circle cx="12" cy="7" r="1.5" fill={color} />
      <circle cx="18" cy="9" r="1.5" fill={color} />
      {/* Decorative gems */}
      <circle cx="9" cy="13" r="0.8" fill="white" opacity="0.6" />
      <circle cx="15" cy="13" r="0.8" fill="white" opacity="0.6" />
    </svg>
  );

  if (animate) {
    return (
      <motion.div
        animate={{ scale: [1, 1.1, 1], rotate: [-2, 2, -2] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        {icon}
      </motion.div>
    );
  }

  return icon;
}

// Cute photo/image icon
export function PhotoIcon({ className = '', size = 24, color = 'currentColor' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      <rect x="3" y="5" width="18" height="14" rx="2" fill={color} opacity="0.9" />
      <circle cx="8" cy="10" r="1.5" fill="white" opacity="0.8" />
      <path d="M3 15l6-6 4 4 3-3 5 5" stroke="white" strokeWidth="1.5" strokeLinecap="round" opacity="0.8" />
    </svg>
  );
}
