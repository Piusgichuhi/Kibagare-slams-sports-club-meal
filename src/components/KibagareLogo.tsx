// components/KibagareLogo.tsx
import React from 'react';

interface KibagareLogoProps {
  className?: string;
  size?: number;
  variant?: 'full' | 'icon' | 'text';
}

export const KibagareLogo: React.FC<KibagareLogoProps> = ({ 
  className = "", 
  size = 40,
  variant = 'full'
}) => {
  if (variant === 'icon') {
    return (
      <svg 
        width={size} 
        height={size} 
        viewBox="0 0 100 100" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        {/* Shield background */}
        <path d="M50 5 L85 20 L85 45 C85 70 70 85 50 95 C30 85 15 70 15 45 L15 20 L50 5Z" 
              fill="#DC2626" stroke="#991B1B" strokeWidth="2"/>
        
        {/* Soccer ball pattern */}
        <circle cx="50" cy="48" r="18" fill="white" stroke="#DC2626" strokeWidth="2"/>
        <path d="M50 30 L50 66 M32 48 L68 48 M38 35 L62 61 M38 61 L62 35" 
              stroke="#DC2626" strokeWidth="2"/>
        <polygon points="50,30 45,38 55,38" fill="#DC2626"/>
        <polygon points="50,66 45,58 55,58" fill="#DC2626"/>
        <polygon points="32,48 40,45 40,51" fill="#DC2626"/>
        <polygon points="68,48 60,45 60,51" fill="#DC2626"/>
        
        {/* Chef hat element */}
        <path d="M25 20 L30 15 L35 20 L40 15 L45 20 L50 15 L55 20 L60 15 L65 20 L70 15 L75 20" 
              stroke="#FCD34D" strokeWidth="3" fill="none"/>
        
        <text x="50" y="88" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold" fontFamily="monospace">
          SLAMS
        </text>
      </svg>
    );
  }
  
  if (variant === 'text') {
    return (
      <div className={`flex flex-col ${className}`}>
        <span className="font-black text-red-600 dark:text-red-500 text-lg tracking-tight uppercase">
          KIBAGARE
        </span>
        <span className="font-mono text-[10px] text-neutral-500 dark:text-neutral-400 tracking-wider -mt-1">
          SLAMS SC
        </span>
      </div>
    );
  }
  
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <svg 
        width={size} 
        height={size} 
        viewBox="0 0 100 100" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Shield background */}
        <path d="M50 5 L85 20 L85 45 C85 70 70 85 50 95 C30 85 15 70 15 45 L15 20 L50 5Z" 
              fill="#DC2626" stroke="#991B1B" strokeWidth="2"/>
        
        {/* Soccer ball pattern */}
        <circle cx="50" cy="48" r="18" fill="white" stroke="#DC2626" strokeWidth="2"/>
        <path d="M50 30 L50 66 M32 48 L68 48 M38 35 L62 61 M38 61 L62 35" 
              stroke="#DC2626" strokeWidth="2"/>
        <polygon points="50,30 45,38 55,38" fill="#DC2626"/>
        <polygon points="50,66 45,58 55,58" fill="#DC2626"/>
        <polygon points="32,48 40,45 40,51" fill="#DC2626"/>
        <polygon points="68,48 60,45 60,51" fill="#DC2626"/>
        
        <text x="50" y="88" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold" fontFamily="monospace">
          SLAMS
        </text>
      </svg>
      
      <div className="flex flex-col">
        <span className="font-black text-red-600 dark:text-red-500 text-sm tracking-tight uppercase leading-tight">
          KIBAGARE
        </span>
        <span className="font-mono text-[8px] text-neutral-500 dark:text-neutral-400 tracking-wider -mt-0.5">
          SLAMS SPORTS CLUB
        </span>
      </div>
    </div>
  );
};