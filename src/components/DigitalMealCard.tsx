/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CreditCard, Shield, Pocket, Eye, RefreshCw, CheckCircle2, Clock, Loader2, AlertTriangle } from 'lucide-react';
import { OrderStatus } from '../types';

interface DigitalMealCardProps {
  playerName: string;
  jerseyNumber: number;
  position: string;
  mealName: string;
  mealTime: 'breakfast' | 'lunch' | 'dinner';
  price: number;
  status?: OrderStatus;
  specialInstructions?: string;
  orderId?: string;
  date?: string;
  playerAllergyNotes?: string;
}

export const DigitalMealCard: React.FC<DigitalMealCardProps> = ({
  playerName,
  jerseyNumber,
  position,
  mealName,
  mealTime,
  price,
  status = 'pending',
  specialInstructions = 'No special requirements.',
  orderId = 'N/A',
  date = new Date().toLocaleDateString(),
  playerAllergyNotes,
}) => {
  const [flipped, setFlipped] = useState(false);

  // Determine if there are target warning instructions stored
  const orderHasInstructions = specialInstructions && 
    specialInstructions.trim().length > 0 && 
    specialInstructions.trim() !== 'No special requirements.' &&
    specialInstructions.trim() !== 'No custom dietary changes...';
  
  const hasAllergyAlert = !!(playerAllergyNotes?.trim() || orderHasInstructions);

  const getInstructionsText = () => {
    const parts: string[] = [];
    if (playerAllergyNotes && playerAllergyNotes.trim().length > 0) {
      parts.push(`Profile Note: ${playerAllergyNotes.trim()}`);
    }
    if (orderHasInstructions && specialInstructions) {
      parts.push(`Order Note: ${specialInstructions.trim()}`);
    }
    return parts.length > 0 ? parts.join(' | ') : 'No custom dietary changes...';
  };

  // Status mapping
  const statusStyles = {
    pending: {
      bg: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
      text: 'PENDING',
      dot: 'bg-amber-500',
      icon: <Clock className="w-3.5 h-3.5" />,
    },
    preparing: {
      bg: 'bg-red-500/10 text-red-500 border-red-500/20',
      text: 'PREPARING',
      dot: 'bg-red-500 animate-pulse',
      icon: <Loader2 className="w-3.5 h-3.5 animate-spin" />,
    },
    served: {
      bg: 'bg-green-500/10 text-green-500 border-green-500/20',
      text: 'SERVED',
      dot: 'bg-green-500',
      icon: <CheckCircle2 className="w-3.5 h-3.5" />,
    },
  };

  const activeStatus = statusStyles[status];

  // Formatting meal code placeholder like credit card number: e.g. "LUNC 4122 STK SWE"
  const getFormatMealCode = () => {
    const timeCode = mealTime.substring(0, 4).toUpperCase();
    const jCode = String(jerseyNumber).padStart(2, '0');
    const nameCode1 = mealName.substring(0, 4).toUpperCase().replace(/[^A-Z]/g, 'M');
    const nameCode2 = mealName.length > 8 ? mealName.substring(8, 12).toUpperCase().replace(/[^A-Z]/g, 'K') : 'MEAL';
    return `${timeCode} ${jCode}99 ${nameCode1} ${nameCode2}`;
  };

  return (
    <div className="flex flex-col items-center select-none" id={`meal-card-container-${orderId}`}>
      {/* 3D Perspective Wrapper */}
      <div 
        className="w-full max-w-[380px] h-[225px] cursor-pointer [perspective:1000px] group"
        onClick={() => setFlipped(!flipped)}
      >
        <motion.div
          className="relative w-full h-full [transform-style:preserve-3d] transition-transform duration-700"
          animate={{ rotateY: flipped ? 180 : 0 }}
        >
          {/* FRONT OF THE CARD */}
          <div className="absolute w-full h-full rounded-[24px] bg-gradient-to-br from-[#1A1A1A] to-[#050505] text-white border border-white/10 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)] flex flex-col justify-between p-6 overflow-hidden backface-hidden [backface-visibility:hidden]">
            {/* Glossy overlay grid */}
            <div className="absolute inset-0 bg-gradient-to-tr from-black via-neutral-950 to-neutral-800 opacity-60 z-0" />
            
            {/* Red carbon diagonal stripe from Professional Polish template */}
            <div className="absolute top-0 right-0 w-32 h-full bg-red-600 skew-x-[-15deg] translate-x-12 opacity-90 z-0 transition-transform duration-500 group-hover:translate-x-10" />

            {/* Top Row: Club Identity & Card Type */}
            <div className="flex justify-between items-start z-10">
              <div className="flex items-center gap-2">
                <div className="p-1 rounded-md bg-red-600 text-white flex items-center justify-center shadow-md">
                  <Shield className="w-5 h-5 fill-white text-red-600" />
                </div>
                <div>
                  <h4 className="font-sans font-black text-xs tracking-wider text-white leading-3 uppercase italic">SLAMS SC</h4>
                  <span className="text-[8px] font-mono text-neutral-400 tracking-widest uppercase">MEALPASS // CHIP</span>
                </div>
              </div>
              <div className="text-right flex flex-col items-end gap-1">
                <span className="text-[10px] font-mono bg-neutral-900/80 px-2 py-0.5 rounded border border-white/10 text-white font-bold tracking-widest leading-none">
                  {mealTime.toUpperCase()}
                </span>
                {hasAllergyAlert && (
                  <span className="inline-flex items-center gap-1 text-[7.5px] font-mono bg-amber-500/10 text-amber-500 border border-amber-500/30 px-1.5 py-0.5 rounded uppercase tracking-wider font-extrabold animate-[pulse_1.5s_infinite] leading-none">
                    <AlertTriangle className="w-2.5 h-2.5 text-amber-500" /> Allergy Alert
                  </span>
                )}
              </div>
            </div>

            {/* Middle Row: Gold SIM Chip & Antenna Wave */}
            <div className="flex items-center justify-between z-10 my-1">
              {/* Gold Chip Professional Polish style */}
              <div className="w-12 h-10 bg-gradient-to-br from-yellow-500 to-yellow-200 rounded-md opacity-80 border border-black/20 flex flex-col justify-around p-1 shadow-inner relative overflow-hidden">
                <div className="h-px bg-black/40 w-full"></div>
                <div className="h-px bg-black/40 w-full"></div>
                <div className="h-px bg-black/40 w-full"></div>
              </div>
              {/* Pocket Signal/NFC wave */}
              <div className="flex gap-1 items-end h-5 text-neutral-400">
                <div className="w-1 h-1.5 rounded-full bg-current" />
                <div className="w-1 h-2.5 rounded-full bg-current" />
                <div className="w-1 h-3.5 rounded-full bg-current" />
                <div className="w-1 h-4.5 rounded-full bg-current" />
              </div>
            </div>

            {/* Dynamic Card Number Replacement (Formatted Meal code) */}
            <div className="z-10 py-1">
              <span className="font-mono font-bold text-sm tracking-[0.25em] text-neutral-100 flex justify-between drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                {getFormatMealCode()}
              </span>
            </div>

            {/* Bottom Row: Player Name, Expiry/Jersey & Price */}
            <div className="flex justify-between items-end z-10 pt-1 text-xs">
              <div className="max-w-[180px]">
                <p className="text-[8px] font-mono text-neutral-400 uppercase tracking-widest">ATHLETE</p>
                <p className="font-sans font-bold tracking-wide text-white truncate uppercase text-sm">{playerName}</p>
                <p className="text-[9px] font-mono text-red-500 font-extrabold uppercase bg-black/50 px-1 py-0.5 rounded inline-block mt-0.5">#{jerseyNumber} • {position}</p>
              </div>

              <div className="text-right flex items-end gap-3 bg-black/40 p-1.5 rounded border border-white/5 backdrop-blur-xs">
                <div>
                  <p className="text-[8px] font-mono text-neutral-400 uppercase tracking-widest">EXPIRES</p>
                  <p className="font-mono text-white text-[9px]">{date}</p>
                </div>
                <div>
                  <p className="text-[8px] font-mono text-neutral-400 uppercase tracking-widest">BUDGET</p>
                  <p className="font-mono font-bold text-red-500 text-xs">${price.toFixed(2)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* BACK OF THE CARD */}
          <div className="absolute w-full h-full rounded-[24px] bg-[#0F0F0F] border border-white/10 shadow-xl flex flex-col justify-between py-5 overflow-hidden [transform:rotateY(180deg)] backface-hidden [backface-visibility:hidden]">
            {/* Magnetic Stripe */}
            <div className="w-full h-11 bg-neutral-950 z-10" />

            {/* Code and Signature panel */}
            <div className="px-5 z-10">
              <div className="grid grid-cols-4 gap-2 items-center">
                {/* Signature Panel with instructions printed inside */}
                <div className={`col-span-3 h-8 text-neutral-950 text-[9.5px] px-2 italic font-mono flex items-center overflow-hidden border-r-4 ${hasAllergyAlert ? 'border-amber-500 bg-amber-50/95 font-bold' : 'border-red-600 bg-neutral-100'} truncate rounded-sm select-text`}>
                  {getInstructionsText()}
                </div>
                {/* CCV substitute */}
                <div className="text-center h-8 bg-neutral-800 flex items-center justify-center border border-neutral-700 rounded-sm">
                  <span className="font-mono text-xs text-white tracking-widest font-bold">
                    ID-{orderId.length > 5 ? orderId.substring(0, 5).toUpperCase() : orderId.toUpperCase()}
                  </span>
                </div>
              </div>
              <div className="flex justify-between items-center mt-1">
                <p className="text-[8px] font-mono text-neutral-400 uppercase tracking-wide">
                  SIGNATURE PANEL / CUSTOM DIETARY REQUESTS
                </p>
                {hasAllergyAlert && (
                  <span className="inline-flex items-center gap-0.5 text-[8px] font-mono text-amber-500 font-extrabold animate-[pulse_1.5s_infinite]">
                    <AlertTriangle className="w-3 h-3 text-amber-500" /> ALLERGY ALERT
                  </span>
                )}
              </div>
            </div>

            {/* Bottom Section */}
            <div className="flex justify-between items-center px-5 z-10">
              {/* Status block */}
              <div className="flex flex-col gap-0.5">
                <span className="text-[8px] font-mono text-neutral-500 uppercase tracking-wider">ORDER STATUS</span>
                <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold border ${activeStatus.bg}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${activeStatus.dot}`} />
                  {activeStatus.icon}
                  {activeStatus.text}
                </span>
              </div>

              {/* Fake QR barcode mockup */}
              <div className="flex items-center gap-2">
                <div className="bg-white p-1 rounded-sm flex items-center justify-center">
                  <div className="w-8 h-8 flex flex-col justify-between font-mono font-bold text-[3px] leading-none text-black select-none">
                    <div className="flex justify-between">
                      <span>■ ■ ■ ■ ■</span>
                      <span>■ □ ■ ■</span>
                    </div>
                    <div className="flex justify-between">
                      <span>■ □ □ ■</span>
                      <span>□ ■ ■ ■</span>
                    </div>
                    <div className="flex justify-between">
                      <span>■ ■ ■ □</span>
                      <span>■ ■ □ ■</span>
                    </div>
                    <span className="tracking-tight font-black text-center select-text">QR SCAN</span>
                  </div>
                </div>
                <div className="text-left text-[8px] font-mono text-neutral-500 leading-none">
                  <p className="text-neutral-300 font-bold">BUDGET REF</p>
                  <p>#{orderId.substring(0, 6)}</p>
                </div>
              </div>
            </div>

            {/* Fine print */}
            <div className="px-5 text-center text-[7px] font-mono text-neutral-600 border-t border-neutral-800 pt-1 leading-tight">
              PROPERTY OF KIBAGARE SLAMS SPORT CLUB. ISSUED UNDER STRICT ATHLETIC BUDGET CONTROLS.
            </div>
          </div>
        </motion.div>
      </div>

      <p className="text-[10.5px] font-mono text-neutral-500 dark:text-neutral-400 mt-2 flex items-center gap-1.5 hover:text-red-500 transition-colors">
        <RefreshCw className="w-3 h-3 animate-spin duration-[4000ms]" /> Tap card to flip and view details
      </p>
    </div>
  );
};
