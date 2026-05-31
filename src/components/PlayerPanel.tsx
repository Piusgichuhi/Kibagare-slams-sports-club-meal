/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Player, MenuItem, Order } from '../types';
import { DigitalMealCard } from './DigitalMealCard';
import { User, Utensils, Send, Check, Sparkles, AlertCircle, CreditCard, Mail, Phone, AlertTriangle, History } from 'lucide-react';

interface PlayerPanelProps {
  players: Player[];
  menuItems: MenuItem[];
  orders: Order[];
  onSubmitOrder: (order: Omit<Order, 'id' | 'orderDate' | 'status'>) => void;
  loggedInPlayerId?: string;
  onUpdatePlayer?: (id: string, updatedFields: Partial<Player>) => void;
  onLogout?: () => void;
}

export const PlayerPanel: React.FC<PlayerPanelProps> = ({
  players,
  menuItems,
  orders,
  onSubmitOrder,
  loggedInPlayerId,
  onUpdatePlayer,
  onLogout,
}) => {
  // Configured states
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>(loggedInPlayerId || players[0]?.id || '');
  const [selectedCategory, setSelectedCategory] = useState<'breakfast' | 'lunch' | 'dinner'>('lunch');
  const [selectedMealId, setSelectedMealId] = useState<string>('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [activeTab, setActiveTab] = useState<'breakfast' | 'lunch' | 'dinner'>('lunch');
  const [panelActiveTab, setPanelActiveTab] = useState<'menu' | 'history'>('menu');

  // Inline Profile Edit Local States
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState('');
  const [editJersey, setEditJersey] = useState('');
  const [editPosition, setEditPosition] = useState('');
  const [editSport, setEditSport] = useState('');
  const [editDiet, setEditDiet] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAllergyNotes, setEditAllergyNotes] = useState('');
  const [saveSuccessMessage, setSaveSuccessMessage] = useState('');

  // Sync with selected player
  const currentPlayer = players.find(p => p.id === selectedPlayerId);

  const isProfileIncomplete = currentPlayer && (
    !currentPlayer.sportCategory || 
    !currentPlayer.dietCategory || 
    !currentPlayer.phoneNumber || 
    !currentPlayer.email
  );

  // Sync selectedPlayerId if loggedInPlayerId changes
  React.useEffect(() => {
    if (loggedInPlayerId) {
      setSelectedPlayerId(loggedInPlayerId);
    }
  }, [loggedInPlayerId]);

  // Sync local edit states with current user details
  React.useEffect(() => {
    if (currentPlayer) {
      setEditName(currentPlayer.name || '');
      setEditJersey(String(currentPlayer.jerseyNumber ?? ''));
      setEditPosition(currentPlayer.position || 'Midfielder');
      setEditSport(currentPlayer.sportCategory || '');
      setEditDiet(currentPlayer.dietCategory || '');
      setEditEmail(currentPlayer.email || '');
      setEditPhone(currentPlayer.phoneNumber || '');
      setEditAllergyNotes(currentPlayer.playerAllergyNotes || '');
    }
  }, [selectedPlayerId, players, isEditingProfile]);

  const handleProfileUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPlayer || !onUpdatePlayer) return;

    const jerseyNum = parseInt(editJersey);
    if (isNaN(jerseyNum) || jerseyNum < 0 || jerseyNum > 99) {
      alert('Please enter a Jersey number between 0 and 99.');
      return;
    }

    if (!editSport) {
      alert('Please select a Sport Category.');
      return;
    }

    if (!editDiet) {
      alert('Please select a Diet Category.');
      return;
    }

    if (!editPhone.trim()) {
      alert('Please enter your Phone Number.');
      return;
    }

    if (!editEmail.trim()) {
      alert('Please enter your Email Address.');
      return;
    }

    onUpdatePlayer(currentPlayer.id, {
      name: editName.trim(),
      jerseyNumber: jerseyNum,
      position: editPosition,
      sportCategory: editSport,
      dietCategory: editDiet,
      email: editEmail.trim() || undefined,
      phoneNumber: editPhone.trim() || undefined,
      playerAllergyNotes: editAllergyNotes.trim() || undefined,
    });

    setSaveSuccessMessage('Athletic details and categories updated successfully!');
    setIsEditingProfile(false);
    setTimeout(() => {
      setSaveSuccessMessage('');
    }, 4500);
  };

  // Filter menu items by meal time category and availability
  const availableMeals = menuItems.filter(
    item => item.category === activeTab && item.isAvailable
  );

  // Auto-select first item when active tab changes
  React.useEffect(() => {
    if (availableMeals.length > 0) {
      setSelectedMealId(availableMeals[0].id);
    } else {
      setSelectedMealId('');
    }
  }, [activeTab, menuItems]);

  const selectedMeal = menuItems.find(m => m.id === selectedMealId);

  // Find if this player already has an order for today/active session
  const playerActiveOrders = orders.filter(o => o.playerId === selectedPlayerId);
  const latestOrder = playerActiveOrders[playerActiveOrders.length - 1]; // get latest order

  const handleOrderSubmission = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPlayer) return;
    if (!selectedMeal) return;

    onSubmitOrder({
      playerId: currentPlayer.id,
      playerName: currentPlayer.name,
      jerseyNumber: currentPlayer.jerseyNumber,
      mealId: selectedMeal.id,
      mealName: selectedMeal.name,
      mealPrice: selectedMeal.price,
      mealTime: activeTab,
      specialInstructions: specialInstructions.trim() || undefined,
    });

    // Clear message instructions
    setSpecialInstructions('');
  };

  if (isProfileIncomplete && currentPlayer) {
    return (
      <div className="max-w-2xl mx-auto space-y-6 text-left animate-[fadeIn_0.3s_ease-out]" id="p-registration-required">
        <div className="bg-white dark:bg-[#121212] border border-red-600/30 rounded-[24px] p-6 sm:p-8 shadow-xl relative overflow-hidden">
          {/* Aesthetic glow */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/10 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex items-center gap-3 pb-4 mb-4 border-b border-neutral-100 dark:border-white/5">
            <div className="p-2.5 rounded-xl bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-500 shrink-0">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <span className="text-[9px] font-mono text-neutral-400 uppercase tracking-widest font-black block">// FIRST-TIME CREDENTIAL CONFIRMATION</span>
              <h3 className="font-sans font-black text-sm uppercase tracking-tight text-neutral-900 dark:text-white mt-1">
                Complete Athlete Profile File
              </h3>
            </div>
          </div>

          <p className="text-xs text-neutral-500 dark:text-neutral-450 leading-relaxed mb-6">
            Welcome, <strong>{currentPlayer.name}</strong>! Your account has been provisioned by the coaching staff. Before you can request authorized dynamic meal pass tickets, you must complete your sports details, nutritional categories, and contact credentials so the pantry chef can tailor meals to your performance metrics.
          </p>

          <form onSubmit={handleProfileUpdateSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[9px] font-mono font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Athlete Name</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-[#080808] border border-neutral-200 dark:border-white/5 rounded-xl py-2.5 px-3.5 text-xs text-neutral-900 dark:text-white focus:outline-none focus:border-red-600 font-bold"
                />
              </div>

              <div>
                <label className="block text-[9px] font-mono font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Jersey / ID No</label>
                <input
                  type="number"
                  required
                  min="0"
                  max="99"
                  value={editJersey}
                  onChange={(e) => setEditJersey(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-[#080808] border border-neutral-200 dark:border-white/5 rounded-xl py-2.5 px-3.5 text-xs text-neutral-900 dark:text-white focus:outline-none focus:border-red-600 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[9px] font-mono font-bold text-neutral-450 dark:text-neutral-500 uppercase tracking-widest mb-1.5">Sport Category</label>
                <select
                  required
                  value={editSport}
                  onChange={(e) => setEditSport(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-[#080808] border border-neutral-200 dark:border-white/5 rounded-xl py-2.5 px-3.5 text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-red-600 font-bold"
                >
                  <option value="">-- Choose Sport --</option>
                  <option value="Football">Football / Soccer</option>
                  <option value="Athletics">Athletics / Track</option>
                  <option value="Basketball">Basketball</option>
                  <option value="Rugby">Rugby Association</option>
                  <option value="Lawn Tennis">Lawn Tennis</option>
                  <option value="Futsal">Futsal Club</option>
                </select>
              </div>

              <div>
                <label className="block text-[9px] font-mono font-bold text-neutral-455 dark:text-neutral-500 uppercase tracking-widest mb-1.5">Diet Category</label>
                <select
                  required
                  value={editDiet}
                  onChange={(e) => setEditDiet(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-[#080808] border border-neutral-200 dark:border-white/5 rounded-xl py-2.5 px-3.5 text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-red-600 font-bold"
                >
                  <option value="">-- Choose Nutrition --</option>
                  <option value="High-Protein">High Protein Base</option>
                  <option value="Keto Fats">Low Carb Keto Fats</option>
                  <option value="Endurance">Endurance Fuel (Carb)</option>
                  <option value="Shredding Diet">Shredding Lean Cuts</option>
                  <option value="Plant-Based">Plant-Based Greens</option>
                </select>
              </div>

              <div>
                <label className="block text-[9px] font-mono font-bold text-neutral-450 dark:text-neutral-500 uppercase tracking-widest mb-1.5">Field Position</label>
                <select
                  required
                  value={editPosition}
                  onChange={(e) => setEditPosition(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-[#080808] border border-neutral-200 dark:border-white/5 rounded-xl py-2.5 px-3.5 text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-red-600 font-bold"
                >
                  <option value="Forward">Forward</option>
                  <option value="Midfielder">Midfielder</option>
                  <option value="Defender">Defender</option>
                  <option value="Goalkeeper">Goalkeeper</option>
                  <option value="Sprinter">Sprinter</option>
                  <option value="Marathoner">Marathoner</option>
                  <option value="Point-Guard">Point-Guard</option>
                  <option value="Winger / Wing-Forward">Winger</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[9px] font-mono font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Email Contact Address</label>
                <input
                  type="email"
                  required
                  placeholder="name@gmail.com"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-[#080808] border border-neutral-200 dark:border-white/5 rounded-xl py-2.5 px-3.5 text-xs text-neutral-900 dark:text-white focus:outline-none focus:border-red-600"
                />
              </div>

              <div>
                <label className="block text-[9px] font-mono font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Phone Number Required</label>
                <input
                  type="tel"
                  required
                  placeholder="+254 700 000 000"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-[#080808] border border-neutral-200 dark:border-white/5 rounded-xl py-2.5 px-3.5 text-xs text-neutral-900 dark:text-white focus:outline-none focus:border-red-600"
                />
              </div>
            </div>

            <div className="pt-4 flex gap-3">
              <button
                type="submit"
                className="flex-grow py-3 bg-red-600 hover:bg-red-700 text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all shadow-md cursor-pointer text-center"
              >
                Save Details & Unlock Portal 🔓
              </button>
              {onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  className="py-3 px-5 bg-neutral-100 dark:bg-[#1C1C1C] text-neutral-500 dark:text-neutral-400 hover:text-red-650 rounded-xl text-xs font-mono uppercase tracking-widest font-bold border border-neutral-200 dark:border-transparent cursor-pointer"
                >
                  Log Out
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="player-panel-root">
      {/* LEFT COLUMN: IDENTITY & MENU SELECTOR */}
      <div className="lg:col-span-7 space-y-6">
        
        {/* Step 1: Identity & Profile Editor */}
        <div className="bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 rounded-[20px] p-6 shadow-sm">
          
          {/* Header */}
          <div className="flex justify-between items-start gap-3 mb-5 border-b border-neutral-100 dark:border-white/5 pb-3.5">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-500">
                <User className="w-5 h-5 animate-pulse" />
              </div>
              <div className="text-left">
                <h3 className="font-sans font-black text-xs tracking-wider uppercase text-neutral-900 dark:text-white flex items-center gap-2 italic">
                  ATHLETE PROFILE PORTAL <span className="text-[9px] font-mono text-neutral-400 not-italic">// ATHLETE FILE</span>
                </h3>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400">Manage your sports details, nutritional categories and orders</p>
              </div>
            </div>

            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="px-3 py-1 bg-neutral-100 dark:bg-[#1C1C1C] text-neutral-500 dark:text-neutral-400 hover:text-red-650 rounded-lg text-[10px] font-mono uppercase tracking-widest font-bold border border-neutral-200 dark:border-transparent cursor-pointer"
              >
                Log Out
              </button>
            )}
          </div>

          {/* Success toast inside card */}
          {saveSuccessMessage && (
            <div className="mb-4 p-3 rounded-xl bg-green-500/10 text-green-500 border border-green-500/20 text-xs font-mono font-bold flex items-center gap-2 text-left">
              <Check className="w-4 h-4 shrink-0" />
              <span>{saveSuccessMessage}</span>
            </div>
          )}

          {/* If Editing Profile details */}
          {isEditingProfile && currentPlayer ? (
            <form onSubmit={handleProfileUpdateSubmit} className="space-y-4 text-left animate-[fadeIn_0.2s_ease-out]">
              <div className="border-b border-dashed border-neutral-200 dark:border-white/5 pb-2">
                <p className="text-xs font-bold uppercase text-red-604 text-red-650 tracking-wider">Fill in Personal Details & Categories</p>
                <p className="text-[10px] text-neutral-400">Keep your club record synchronized for optimized macronutrient planning.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[9px] font-mono font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Athlete Name</label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full bg-neutral-50 dark:bg-[#080808] border border-neutral-200 dark:border-white/5 rounded-xl py-2 px-3 text-xs text-neutral-900 dark:text-white focus:outline-none focus:border-red-600 font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-mono font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Jersey / ID No</label>
                  <input
                    type="number"
                    required
                    min="0"
                    max="99"
                    value={editJersey}
                    onChange={(e) => setEditJersey(e.target.value)}
                    className="w-full bg-neutral-50 dark:bg-[#080808] border border-neutral-200 dark:border-white/5 rounded-xl py-2 px-3 text-xs text-neutral-900 dark:text-white focus:outline-none focus:border-red-600 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[9px] font-mono font-bold text-neutral-450 dark:text-neutral-500 uppercase tracking-widest mb-1.5">Sport Category</label>
                  <select
                    value={editSport}
                    onChange={(e) => setEditSport(e.target.value)}
                    className="w-full bg-neutral-50 dark:bg-[#080808] border border-neutral-200 dark:border-white/5 rounded-xl py-2 px-3 text-xs text-neutral-900 dark:text-white focus:outline-none focus:border-red-600 font-bold"
                  >
                    <option value="Football">Football / Soccer</option>
                    <option value="Athletics">Athletics / Track</option>
                    <option value="Basketball">Basketball</option>
                    <option value="Rugby">Rugby Association</option>
                    <option value="Lawn Tennis">Lawn Tennis</option>
                    <option value="Futsal">Futsal Club</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[9px] font-mono font-bold text-neutral-455 dark:text-neutral-500 uppercase tracking-widest mb-1.5">Diet Category</label>
                  <select
                    value={editDiet}
                    onChange={(e) => setEditDiet(e.target.value)}
                    className="w-full bg-neutral-50 dark:bg-[#080808] border border-neutral-200 dark:border-white/5 rounded-xl py-2 px-3 text-xs text-neutral-900 dark:text-white focus:outline-none focus:border-red-600 font-bold"
                  >
                    <option value="High-Protein">High Protein Base</option>
                    <option value="Keto Fats">Low Carb Keto Fats</option>
                    <option value="Endurance">Endurance Fuel (Carb)</option>
                    <option value="Shredding Diet">Shredding Lean Cuts</option>
                    <option value="Plant-Based">Plant-Based Greens</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[9px] font-mono font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Game Position</label>
                  <select
                    value={editPosition}
                    onChange={(e) => setEditPosition(e.target.value)}
                    className="w-full bg-neutral-50 dark:bg-[#080808] border border-neutral-200 dark:border-white/5 rounded-xl py-2 px-3 text-xs text-neutral-900 dark:text-white focus:outline-none focus:border-red-600 font-bold"
                  >
                    <option value="Forward">Forward</option>
                    <option value="Midfielder">Midfielder</option>
                    <option value="Defender">Defender</option>
                    <option value="Goalkeeper">Goalkeeper</option>
                    <option value="Sprinter">Sprinter</option>
                    <option value="Marathoner">Marathoner</option>
                    <option value="Point-Guard">Point-Guard</option>
                    <option value="Winger / Wing-Forward">Winger</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[9px] font-mono font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Email Contact</label>
                  <input
                    type="email"
                    placeholder="name@kibagareslams.com"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="w-full bg-neutral-50 dark:bg-[#080808] border border-neutral-200 dark:border-white/5 rounded-xl py-2 px-3 text-xs text-neutral-900 dark:text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-mono font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Phone Number</label>
                  <input
                    type="tel"
                    placeholder="+254 700 000 000"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full bg-neutral-50 dark:bg-[#080808] border border-neutral-200 dark:border-white/5 rounded-xl py-2 px-3 text-xs text-neutral-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[9px] font-mono font-bold text-neutral-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500 animate-pulse" /> Profile Allergy Warnings & Permanent Dietary Instructions
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Allergic to peanuts and tree nuts; Gluten intolerance. Leaving empty means no permanent stored allergies."
                  value={editAllergyNotes}
                  onChange={(e) => setEditAllergyNotes(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-[#080808] border border-neutral-200 dark:border-white/5 rounded-xl py-2 px-3 text-xs text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500 font-mono"
                />
                <span className="text-[9px] text-neutral-400 mt-1 block">Storing instructions in your profile will trigger the \"Allergy Alert\" safety beacon on your MealPass credit card.</span>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-wider rounded-lg transition-colors cursor-pointer"
                >
                  Save Profile Details
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditingProfile(false)}
                  className="px-4 py-2 bg-neutral-100 dark:bg-[#1A1A1A] text-neutral-700 dark:text-neutral-400 text-xs font-bold uppercase tracking-wider rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            /* Read-only layout / Identity card detail summary */
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                {loggedInPlayerId ? (
                  <div className="text-left">
                    <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest font-bold block">AUTHENTICATED USER</span>
                    <span className="text-lg font-black text-neutral-900 dark:text-white uppercase italic leading-none block mt-1">
                      {currentPlayer?.name} <span className="text-red-650 text-red-600">#{currentPlayer?.jerseyNumber}</span>
                    </span>
                  </div>
                ) : (
                  <div className="flex-grow w-full max-w-sm">
                    <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-400 mb-2 text-left">
                      ACTIVE IDENTITY SIMULATION
                    </label>
                    <select
                      value={selectedPlayerId}
                      onChange={(e) => setSelectedPlayerId(e.target.value)}
                      className="w-full bg-neutral-50 dark:bg-[#080808] border border-neutral-200 dark:border-white/5 rounded-xl py-2.5 px-3.5 text-xs focus:outline-none focus:border-red-600 dark:focus:border-red-500 text-neutral-900 dark:text-white cursor-pointer font-bold tracking-wide transition-all"
                    >
                      {players.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} (#{p.jerseyNumber} - {p.position})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {currentPlayer && (
                  <button
                    type="button"
                    onClick={() => setIsEditingProfile(true)}
                    className="shrink-0 px-4 py-2 bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-500 text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-red-200 dark:hover:bg-red-900/30 transition-all cursor-pointer"
                  >
                    ✏️ Fill in Details / Categories
                  </button>
                )}
              </div>

              {/* Grid status details of logged in player */}
              {currentPlayer && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3">
                  <div className="p-3 bg-neutral-50 dark:bg-[#080808] rounded-xl border border-neutral-100 dark:border-white/5 text-left">
                    <p className="text-[8px] font-mono text-neutral-400 uppercase tracking-widest">Sport Level</p>
                    <p className="text-xs font-bold text-neutral-900 dark:text-white mt-1 capitalize">{currentPlayer.sportCategory || 'Football S.C.'}</p>
                  </div>
                  <div className="p-3 bg-neutral-50 dark:bg-[#080808] rounded-xl border border-neutral-100 dark:border-white/5 text-left">
                    <p className="text-[8px] font-mono text-neutral-400 uppercase tracking-widest">Nutrition Slot</p>
                    <p className="text-xs font-bold text-red-600 dark:text-red-500 mt-1 capitalize">{currentPlayer.dietCategory || 'High Protein'}</p>
                  </div>
                  <div className="p-3 bg-neutral-50 dark:bg-[#080808] rounded-xl border border-neutral-100 dark:border-white/5 text-left">
                    <p className="text-[8px] font-mono text-neutral-400 uppercase tracking-widest">Field Role</p>
                    <p className="text-xs font-bold text-neutral-900 dark:text-white mt-1 capitalize">{currentPlayer.position}</p>
                  </div>
                  <div className="p-3 bg-neutral-50 dark:bg-[#080808] rounded-xl border border-neutral-100 dark:border-white/5 text-left">
                    <p className="text-[8px] font-mono text-neutral-400 uppercase tracking-widest">Squad Status</p>
                    <div className="mt-1">
                      {currentPlayer.isActive ? (
                        <span className="text-[9px] font-mono font-bold text-green-500 uppercase">ACTIVE_ROSTER</span>
                      ) : (
                        <span className="text-[9px] font-mono font-bold text-amber-500 uppercase">INACTIVE</span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Render contact info summary as micro tag metadata */}
              {currentPlayer && (currentPlayer.email || currentPlayer.phoneNumber) && (
                <div className="mt-2 text-left bg-neutral-50/50 dark:bg-neutral-950/20 p-2.5 rounded-lg border border-neutral-200/50 dark:border-white/5 text-[10px] font-mono text-neutral-500 flex flex-wrap gap-4">
                  {currentPlayer.email && (
                    <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> {currentPlayer.email}</span>
                  )}
                  {currentPlayer.phoneNumber && (
                    <span className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" /> {currentPlayer.phoneNumber}</span>
                  )}
                </div>
              )}

              {/* Profile Allergy Warning Banner */}
              {currentPlayer && currentPlayer.playerAllergyNotes && (
                <div className="mt-2 text-left bg-amber-500/10 p-2.5 rounded-xl border border-amber-500/20 text-[10px] font-mono text-amber-600 dark:text-amber-400 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                  <div>
                    <strong>ALLERGY ALERT:</strong> {currentPlayer.playerAllergyNotes}
                  </div>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Step 2: Food Menu Picker / Meal History Container */}
        <div className="bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 rounded-[20px] p-6 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-neutral-200 dark:border-white/5 pb-3.5 gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-500">
                {panelActiveTab === 'menu' ? <Utensils className="w-5 h-5" /> : <History className="w-5 h-5 animate-[spin_4s_linear_infinite]" />}
              </div>
              <div className="text-left">
                <h3 className="font-sans font-black text-xs tracking-wider uppercase text-neutral-900 dark:text-white flex items-center gap-2 italic">
                  {panelActiveTab === 'menu' ? "CHEF'S CLUB MENU" : "YOUR MEAL HISTORY"}
                  <span className="text-[9px] font-mono text-neutral-400 not-italic">
                    {panelActiveTab === 'menu' ? "// MACRO NUTRITION" : "// PASS RECORDS"}
                  </span>
                </h3>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  {panelActiveTab === 'menu' 
                    ? "High-performance dietary macros pre-budgeted by nutritional team" 
                    : "Complete chronological history of your nourishing squad sessions"}
                </p>
              </div>
            </div>

            {/* TAB SELECTOR TRIGGERS */}
            <div className="flex gap-1 bg-neutral-100 dark:bg-[#080808] p-1 rounded-xl border border-neutral-200/80 dark:border-white/5 shrink-0 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setPanelActiveTab('menu')}
                className={`px-3 py-1.5 text-[10px] font-bold uppercase rounded-lg tracking-wider transition-all cursor-pointer ${
                  panelActiveTab === 'menu'
                    ? 'bg-red-600 text-white shadow-xs'
                    : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
                }`}
              >
                Order Meal
              </button>
              <button
                type="button"
                onClick={() => setPanelActiveTab('history')}
                className={`px-3 py-1.5 text-[10px] font-bold uppercase rounded-lg tracking-wider transition-all cursor-pointer ${
                  panelActiveTab === 'history'
                    ? 'bg-red-600 text-white shadow-xs'
                    : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
                }`}
              >
                Meal History
              </button>
            </div>
          </div>

          {panelActiveTab === 'history' ? (
            <div className="space-y-4 text-left animate-[fadeIn_0.2s_ease-out]">
              {(() => {
                const playerAllOrders = [...playerActiveOrders].sort(
                  (a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()
                );

                if (playerAllOrders.length === 0) {
                  return (
                    <div className="py-8 text-center bg-neutral-50 dark:bg-neutral-950 rounded-xl border border-dashed border-neutral-200 dark:border-white/5">
                      <History className="w-8 h-8 text-neutral-400 mx-auto mb-2 opacity-60" />
                      <p className="text-xs text-neutral-500 font-medium font-sans">No previous meal records files found.</p>
                      <p className="text-[10px] font-mono text-neutral-400 dark:text-neutral-500 mt-1 uppercase">// Submit meal orders to start building your nutritional file</p>
                    </div>
                  );
                }

                return (
                  <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
                    {playerAllOrders.map((order) => {
                      const dateObj = new Date(order.orderDate);
                      const formattedDate = dateObj.toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      });
                      const formattedTime = dateObj.toLocaleTimeString(undefined, {
                        hour: '2-digit',
                        minute: '2-digit'
                      });

                      // Define neat badge color based on status
                      let statusBg = 'bg-neutral-100 text-neutral-600 dark:bg-neutral-900/50 dark:text-neutral-400 border border-neutral-200/50 dark:border-white/5';
                      if (order.status === 'served') {
                        statusBg = 'bg-green-100/80 text-green-700 dark:bg-green-950/30 dark:text-green-400 border border-green-500/20';
                      } else if (order.status === 'preparing') {
                        statusBg = 'bg-amber-100/80 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400 border border-amber-500/20';
                      } else if (order.status === 'pending') {
                        statusBg = 'bg-red-150/10 text-red-650 dark:bg-red-950/40 dark:text-red-400 border border-red-500/20';
                      }

                      return (
                        <div 
                          key={order.id}
                          className="bg-neutral-50 dark:bg-[#080808] p-3.5 rounded-xl border border-neutral-150 dark:border-white/5 flex flex-col sm:flex-row justify-between sm:items-center gap-3 transition-all hover:border-red-600/20"
                        >
                          <div className="space-y-1 text-left">
                            <div className="flex items-center flex-wrap gap-2">
                              <span className="text-xs font-bold text-neutral-900 dark:text-white uppercase tracking-wide">
                                {order.mealName}
                              </span>
                              <span className="text-[8.5px] font-mono px-2 py-0.5 rounded-md bg-neutral-200/50 dark:bg-neutral-905 dark:bg-neutral-900 text-neutral-550 dark:text-neutral-405 dark:text-neutral-450 uppercase font-bold border border-neutral-300/30 dark:border-white/5">
                                {order.mealTime}
                              </span>
                            </div>
                            
                            <div className="flex items-center flex-wrap gap-1.5 text-[9.5px] font-mono text-neutral-400 dark:text-neutral-500">
                              <span className="font-bold">{formattedDate}</span>
                              <span>•</span>
                              <span>{formattedTime}</span>
                              {order.specialInstructions && (
                                <>
                                  <span>•</span>
                                  <span className="italic max-w-[200px] truncate" title={order.specialInstructions}>
                                    "{order.specialInstructions}"
                                  </span>
                                </>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                            <span className={`text-[8.5px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-md ${statusBg}`}>
                              {order.status}
                            </span>
                            <span className="font-mono font-extrabold text-red-600 dark:text-red-500 text-xs">
                              KSh {order.mealPrice.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
          ) : (
            <>
              {/* Tab toggles */}
              <div className="grid grid-cols-3 gap-2 bg-neutral-100 dark:bg-[#080808] p-1.5 rounded-xl border border-neutral-200/80 dark:border-white/5">
                {(['breakfast', 'lunch', 'dinner'] as const).map((time) => (
                  <button
                    key={time}
                    type="button"
                    onClick={() => setActiveTab(time)}
                    className={`py-1.5 text-xs font-bold uppercase rounded-md tracking-wider transition-all cursor-pointer ${
                      activeTab === time
                        ? 'bg-red-600 text-white shadow-xs'
                        : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
                    }`}
                  >
                    {time}
                  </button>
                ))}
              </div>

              {/* Form to submit order */}
              {currentPlayer?.isActive === false ? (
                <div className="p-4 bg-amber-500/10 text-amber-500 border border-amber-500/20 rounded-lg text-xs flex items-center gap-2.5 text-left">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>This player is currently flagged as INACTIVE by the coaching staff. Meals are restricted until rostered.</span>
                </div>
              ) : (
                <form onSubmit={handleOrderSubmission} className="space-y-4">
                  {/* Menu items list */}
                  <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                    {availableMeals.length === 0 ? (
                      <p className="text-xs text-neutral-500 italic py-4 text-left">No available meals listed for this category.</p>
                    ) : (
                      availableMeals.map((meal) => (
                        <label
                          key={meal.id}
                          className={`block p-3 rounded-lg border transition-all cursor-pointer text-left ${
                            selectedMealId === meal.id
                              ? 'border-red-600 bg-red-600/5 dark:bg-red-600/10'
                              : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 bg-neutral-50 dark:bg-neutral-950/40'
                          }`}
                        >
                          <div className="flex justify-between items-start gap-3">
                            <div className="flex items-center gap-3">
                              <input
                                type="radio"
                                name="mealOption"
                                checked={selectedMealId === meal.id}
                                onChange={() => setSelectedMealId(meal.id)}
                                className="text-red-600 accent-red-600 mt-0.5 focus:ring-red-500 rounded-full w-4 h-4"
                              />
                              <div>
                                <p className="font-semibold text-xs text-neutral-800 dark:text-neutral-100">{meal.name}</p>
                                <p className="text-[10px] text-neutral-400 dark:text-neutral-500 mt-1 leading-relaxed">
                                  {meal.description}
                                </p>
                              </div>
                            </div>
                            <span className="font-mono text-xs font-bold text-red-600 dark:text-red-500 shrink-0">
                              KSh {meal.price.toFixed(2)}
                            </span>
                          </div>
                        </label>
                      ))
                    )}
                  </div>

                  {/* Special instructions */}
                  <div>
                    <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-neutral-500 mb-1.5 text-left">
                      Special Dietary Requests (Signature Panel Signature)
                    </label>
                    <textarea
                      rows={2}
                      maxLength={100}
                      placeholder="e.g. Medium steak, allergy warnings, no garlic, extra dressing..."
                      value={specialInstructions}
                      onChange={(e) => setSpecialInstructions(e.target.value)}
                      className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-red-600 dark:focus:border-red-500 text-neutral-900 dark:text-white placeholder:text-neutral-400 text-left"
                    />
                    <span className="block text-right text-[9px] font-mono text-neutral-400 mt-0.5">
                      {specialInstructions.length}/100 characters max
                    </span>
                  </div>

                  {/* Control Action Button */}
                  <button
                    type="submit"
                    disabled={!selectedMealId}
                    id="btn-submit-meal-order"
                    className="w-full py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-extrabold text-xs rounded-lg shadow-md hover:shadow-lg transition-all uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" /> Submit Live Meal Card
                  </button>
                </form>
              )}
            </>
          )}

        </div>
      </div>

      {/* RIGHT COLUMN: LIVE BADGE PREVIEW */}
      <div className="lg:col-span-5 flex flex-col">
        <div className="bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 rounded-[20px] p-6 shadow-sm w-full h-full flex flex-col justify-between space-y-6">
          <div className="text-left">
            <h3 className="font-sans font-black text-xs tracking-wider uppercase text-neutral-900 dark:text-white flex items-center gap-1.5 italic">
              <Sparkles className="w-4 h-4 text-red-600 animate-pulse" /> OFFICIAL DIGITAL PASS <span className="text-[9px] font-mono text-neutral-400 not-italic">// LIVE NFC</span>
            </h3>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Active physical ticket generated for Chef verification on arrival.
            </p>
          </div>

          <div className="py-4 flex items-center justify-center">
            {latestOrder ? (
              <DigitalMealCard
                playerName={latestOrder.playerName}
                jerseyNumber={latestOrder.jerseyNumber}
                position={currentPlayer?.position || 'Athlete'}
                mealName={latestOrder.mealName}
                mealTime={latestOrder.mealTime}
                price={latestOrder.mealPrice}
                status={latestOrder.status}
                specialInstructions={latestOrder.specialInstructions}
                orderId={latestOrder.id}
                playerAllergyNotes={currentPlayer?.playerAllergyNotes}
              />
            ) : (
              /* CARD SKELETON WITH ROUNDED 24PX matching real card dimensions */
              <div 
                id="empty-card-skeleton"
                className="w-full max-w-[340px] h-[215px] rounded-[24px] border-2 border-dashed border-red-600/30 bg-neutral-50 dark:bg-[#0A0A0A] flex flex-col items-center justify-center text-center p-6 space-y-3 relative overflow-hidden shadow-inner"
              >
                {/* Glowing aesthetic lines */}
                <div className="absolute inset-0 bg-gradient-to-tr from-neutral-900/5 via-[#1A1A1A]/10 to-red-600/5 opacity-40 z-0" />
                <div className="w-11 h-11 rounded-full bg-red-100 dark:bg-red-950/45 text-red-600 dark:text-red-500 flex items-center justify-center shadow-xs z-10">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div className="z-10">
                  <p className="font-sans font-black text-xs uppercase text-neutral-800 dark:text-white tracking-widest italic">NO ACTIVE PASS FOUND</p>
                  <p className="text-[10px] text-neutral-500 dark:text-neutral-450 mt-1 leading-normal max-w-[210px] mx-auto">
                    Choose high-performance items from the dietary list on the left and submit to authorize card issuance.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Submitted list helper */}
          <div className="border-t border-neutral-200 dark:border-white/5 pt-4 text-left">
            <h4 className="text-[9px] font-mono font-bold uppercase tracking-widest text-neutral-400 mb-2">
              CURRENT SESSION PASS RECORDS ({playerActiveOrders.length})
            </h4>
            {playerActiveOrders.length === 0 ? (
              <p className="text-[11px] text-neutral-400 dark:text-neutral-500 italic">No submitted meal files yet today.</p>
            ) : (
              <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                {playerActiveOrders.map((o) => (
                  <div 
                    key={o.id}
                    className="flex justify-between items-center bg-neutral-50 dark:bg-[#080808] p-2.5 rounded-xl border border-neutral-200 dark:border-white/5 text-[11px] transition-all hover:border-red-600/20"
                  >
                    <div>
                      <span className="font-bold text-neutral-900 dark:text-white uppercase shrink-0">{o.mealTime}: </span>
                      <span className="text-neutral-650 dark:text-neutral-400 truncate max-w-[130px] inline-block align-bottom">{o.mealName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[8px] font-bold px-2 py-0.5 rounded uppercase border border-white/5 bg-neutral-200 text-neutral-700 dark:bg-[#151515] dark:text-neutral-300">
                        {o.status}
                      </span>
                      <span className="font-mono text-red-500 font-bold">KSh {o.mealPrice.toFixed(2)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
