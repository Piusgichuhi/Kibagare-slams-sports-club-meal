/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Player, Order, ChatMessage, ChefWorkLog } from '../types';
import { PerformanceDashboard } from './PerformanceDashboard';
import { UserPlus, Trash2, Edit2, Check, ShieldAlert, X, AlertCircle, Key, Mail, RefreshCw, Copy, CheckSquare, Lock, Eye, EyeOff, ShieldCheck, Sparkles, Database, Users, TrendingUp, AlertTriangle, MessageSquare, Send, Calendar, History } from 'lucide-react';

interface CoachPanelProps {
  players: Player[];
  orders: Order[];
  onAddPlayer: (player: Omit<Player, 'id'>) => void;
  onUpdatePlayer: (id: string, player: Partial<Player>) => void;
  onDeletePlayer: (id: string) => void;
  activeTab?: 'roster' | 'credentials' | 'performance' | 'chat' | 'approvals';
  onTabChange?: (tab: 'roster' | 'credentials' | 'performance' | 'chat' | 'approvals') => void;
  chatMessages?: ChatMessage[];
  onSendChatMessage?: (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => Promise<void>;
  chefWorkLogs?: ChefWorkLog[];
}

export const CoachPanel: React.FC<CoachPanelProps> = ({
  players,
  orders,
  onAddPlayer,
  onUpdatePlayer,
  onDeletePlayer,
  activeTab,
  onTabChange,
  chatMessages = [],
  onSendChatMessage,
  chefWorkLogs = [],
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [jerseyNumber, setJerseyNumber] = useState('');
  const [position, setPosition] = useState('Forward');
  const [isActive, setIsActive] = useState(true);
  const [addEmail, setAddEmail] = useState('');
  const [addPassword, setAddPassword] = useState('');

  // Editing State
  const [editName, setEditName] = useState('');
  const [editJersey, setEditJersey] = useState('');
  const [editPosition, setEditPosition] = useState('');
  const [editIsActive, setEditIsActive] = useState(true);

  // Error messages
  const [errorMsg, setErrorMsg] = useState('');

  // Coach Inner SubTab state
  const [subTabState, setSubTabState] = useState<'roster' | 'credentials' | 'performance' | 'chat' | 'approvals'>('roster');
  const subTab = activeTab !== undefined ? activeTab : subTabState;
  const setSubTab = onTabChange !== undefined ? onTabChange : setSubTabState;

  // Coach messaging state
  const [coachChatText, setCoachChatText] = useState('');

  // Credentials Management State
  const [selectedCredPlayerId, setSelectedCredPlayerId] = useState<string | null>(() => {
    return players[0]?.id || null;
  });
  const [credSportCategory, setCredSportCategory] = useState('Football');
  const [credDietCategory, setCredDietCategory] = useState('High-Protein');
  const [credEmail, setCredEmail] = useState('');
  const [credPassword, setCredPassword] = useState('');
  const [credAllergyNotes, setCredAllergyNotes] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [credSuccessMsg, setCredSuccessMsg] = useState('');
  const [copySuccessId, setCopySuccessId] = useState<string | null>(null);
  const [searchCredQuery, setSearchCredQuery] = useState('');

  // Sync loaded player details to state on selection
  const selectedPlayer = players.find(p => p.id === selectedCredPlayerId) || players[0];

  React.useEffect(() => {
    if (selectedPlayer) {
      setCredSportCategory(selectedPlayer.sportCategory || 'Football');
      setCredDietCategory(selectedPlayer.dietCategory || 'High-Protein');
      setCredEmail(selectedPlayer.email || '');
      setCredPassword(selectedPlayer.password || '');
      setCredAllergyNotes(selectedPlayer.playerAllergyNotes || '');
    }
  }, [selectedCredPlayerId, players]);

  // Handle single player auto-generation
  const handleAutoGenerateSingle = (p: Player) => {
    if (!p) return;
    const firstName = p.name.trim().split(' ')[0].toLowerCase().replace(/[^a-z0-9]/g, '');
    
    // Email ends similar to example.slams.sportclub@gmail.com
    const generatedEmail = `${firstName}.slams.sportclub@gmail.com`;
    // Password is username@sportclub
    const generatedPassword = `${firstName}@sportclub`;

    setCredEmail(generatedEmail);
    setCredPassword(generatedPassword);
  };

  const positionsList = ['Forward', 'Wing-Forward', 'Midfielder', 'Defender', 'Goalkeeper'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim()) {
      setErrorMsg('Player name is required.');
      return;
    }

    const jNum = parseInt(jerseyNumber);
    if (isNaN(jNum) || jNum < 1 || jNum > 99) {
      setErrorMsg('Jersey number must be between 1 and 99.');
      return;
    }

    // Check if jersey number exists
    if (players.some(p => p.jerseyNumber === jNum)) {
      setErrorMsg(`Jersey #${jNum} is already assigned to another player.`);
      return;
    }

    // Hex colors list for avatar variations
    const redGradients = ['#ef4444', '#dc2626', '#991b1b', '#b91c1c', '#f87171', '#7f1d1d'];
    const randomColor = redGradients[Math.floor(Math.random() * redGradients.length)];

    const first = name.trim().split(' ')[0].toLowerCase().replace(/[^a-z0-0]/g, '') || 'athlete';
    const finalEmail = addEmail.trim() || `${first}.slams.sportclub@gmail.com`;
    const finalPassword = addPassword.trim() || `${first}@sportclub`;

    onAddPlayer({
      name: name.trim(),
      jerseyNumber: jNum,
      position,
      isActive,
      avatarColor: randomColor,
      email: finalEmail,
      password: finalPassword,
    });

    // Reset Form
    setName('');
    setJerseyNumber('');
    setPosition('Forward');
    setIsActive(true);
    setAddEmail('');
    setAddPassword('');
    setShowAddForm(false);
  };

  const startEditing = (p: Player) => {
    setEditingId(p.id);
    setEditName(p.name);
    setEditJersey(String(p.jerseyNumber));
    setEditPosition(p.position);
    setEditIsActive(p.isActive);
    setErrorMsg('');
  };

  const cancelEditing = () => {
    setEditingId(null);
    setErrorMsg('');
  };

  const saveEdit = (id: string) => {
    setErrorMsg('');
    if (!editName.trim()) {
      setErrorMsg('Name cannot be empty.');
      return;
    }

    const jNum = parseInt(editJersey);
    if (isNaN(jNum) || jNum < 1 || jNum > 99) {
      setErrorMsg('Jersey number must be between 1 and 99.');
      return;
    }

    // Check duplicate jersey excluding self
    if (players.some(p => p.id !== id && p.jerseyNumber === jNum)) {
      setErrorMsg(`Jersey #${jNum} is assigned to another player.`);
      return;
    }

    onUpdatePlayer(id, {
      name: editName.trim(),
      jerseyNumber: jNum,
      position: editPosition,
      isActive: editIsActive,
    });

    setEditingId(null);
  };

  // Stats calculation
  // Handle bulk generation for all rostered players
  const handleGenerateAllDetails = () => {
    players.forEach((p) => {
      const first = p.name.trim().split(' ')[0].toLowerCase().replace(/[^a-z0-0]/g, '');
      const genEmail = `${first}.slams.sportclub@gmail.com`;
      const genPassword = `${first}@sportclub`;

      onUpdatePlayer(p.id, {
        email: p.email || genEmail,
        password: p.password || genPassword,
        sportCategory: p.sportCategory || 'Football',
        dietCategory: p.dietCategory || 'High-Protein'
      });
    });

    setCredSuccessMsg('Success! Autogenerated credentials for all players on the roster.');
    setTimeout(() => setCredSuccessMsg(''), 4000);
  };

  const handleSaveCredentials = (playerId: string) => {
    onUpdatePlayer(playerId, {
      email: credEmail,
      password: credPassword,
      sportCategory: credSportCategory,
      dietCategory: credDietCategory,
      playerAllergyNotes: credAllergyNotes.trim() || undefined,
    });
    setCredSuccessMsg('Success! Athlete credentials saved and secured inside the vault.');
    setTimeout(() => setCredSuccessMsg(''), 4000);
  };

  const totalPlayers = players.length;
  const activeCount = players.filter(p => p.isActive).length;
  const inactiveCount = totalPlayers - activeCount;
  const pendingCount = players.filter(p => p.isApproved === false).length;

  return (
    <div className="space-y-6" id="coach-panel-root">
      {/* Mini Stats Banner */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 shadow-sm rounded-xl p-5 text-center transition-all hover:scale-[1.01]">
          <p className="text-[9px] font-mono text-neutral-400 dark:text-neutral-500 uppercase tracking-widest leading-none">TOTAL ROSTER</p>
          <p className="text-3xl font-black text-neutral-950 dark:text-white mt-1.5 font-sans leading-none italic">
            {totalPlayers < 10 ? `0${totalPlayers}` : totalPlayers}
          </p>
        </div>
        <div className="bg-white dark:bg-[#121212] border border-red-500/20 dark:border-red-600/20 shadow-sm rounded-xl p-5 text-center transition-all hover:scale-[1.01]">
          <p className="text-[9px] font-mono text-red-500 dark:text-red-400 uppercase tracking-widest font-bold leading-none">ACTIVE LINEUP</p>
          <p className="text-3xl font-black text-red-600 dark:text-red-550 mt-1.5 font-sans leading-none italic">
            {activeCount < 10 ? `0${activeCount}` : activeCount}
          </p>
        </div>
        <div className="bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 shadow-sm rounded-xl p-5 text-center transition-all hover:scale-[1.01]">
          <p className="text-[9px] font-mono text-neutral-400 dark:text-neutral-500 uppercase tracking-widest leading-none">BENCH/RESERVE</p>
          <p className="text-3xl font-black text-neutral-400 dark:text-neutral-500 mt-1.5 font-sans leading-none italic">
            {inactiveCount < 10 ? `0${inactiveCount}` : inactiveCount}
          </p>
        </div>
      </div>

      {/* Sub tabs selector */}
      <div className="flex border-b border-neutral-250 dark:border-white/10 select-none pb-0.5 overflow-x-auto whitespace-nowrap min-w-full">
        <button
          type="button"
          onClick={() => setSubTab('roster')}
          className={`px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
            subTab === 'roster'
              ? 'border-red-600 text-red-600 dark:text-red-500'
              : 'border-transparent text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300'
          }`}
        >
          <Users className="w-4 h-4" />
          Roster Directory
        </button>
        <button
          type="button"
          onClick={() => setSubTab('credentials')}
          className={`px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
            subTab === 'credentials'
              ? 'border-red-600 text-red-600 dark:text-red-500'
              : 'border-transparent text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300'
          }`}
        >
          <Key className="w-4 h-4" />
          Admin Credential Vault
        </button>
        <button
          type="button"
          onClick={() => setSubTab('performance')}
          className={`px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
            subTab === 'performance'
              ? 'border-red-600 text-red-600 dark:text-red-500'
              : 'border-transparent text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          Athlete Performance
        </button>
        <button
          type="button"
          onClick={() => setSubTab('approvals')}
          className={`px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
            subTab === 'approvals'
              ? 'border-red-600 text-red-600 dark:text-red-500'
              : 'border-transparent text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300'
          }`}
        >
          <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0" />
          <span>Pending Approvals</span>
          {pendingCount > 0 && (
            <span className="bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-400 px-1.5 py-0.5 rounded-full text-[10px] font-black font-mono animate-pulse">
              {pendingCount}
            </span>
          )}
        </button>
      </div>

      {subTab === 'roster' ? (
        <React.Fragment>
          {/* Roster & Controls Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
            <div>
              <h2 className="text-xl font-sans font-black tracking-tight text-neutral-900 dark:text-white uppercase italic flex items-center gap-2">
                ATHLETE ROSTER DIRECTORY <span className="text-[9px] font-mono text-neutral-400 not-italic">// SYS CONF</span>
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">Manage modern athlete credentials, team status, and visual identifiers.</p>
            </div>

            {!showAddForm && (
              <button
                onClick={() => setShowAddForm(true)}
                id="btn-add-player-toggle"
                className="inline-flex items-center justify-center gap-1.5 px-4.5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-md transition-all uppercase tracking-widest cursor-pointer"
              >
                <UserPlus className="w-4 h-4" /> Add New Athlete
              </button>
            )}
          </div>

          {/* Add Athlete Drawer or inline form */}
          {showAddForm && (
            <form 
              onSubmit={handleSubmit} 
              className="bg-neutral-50 dark:bg-[#0C0C0C] border border-red-600/20 rounded-[20px] p-6 space-y-5 shadow-inner"
              id="add-player-form"
            >
              <div className="flex justify-between items-center pb-3 border-b border-neutral-200 dark:border-white/5">
                <h3 className="font-sans font-black text-xs tracking-wider uppercase text-red-600 flex items-center gap-2 italic">
                  <UserPlus className="w-4 h-4" /> CREATE ATHLETE RECORD
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    setErrorMsg('');
                  }}
                  className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 p-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-[9.5px] font-mono font-bold uppercase tracking-wider text-neutral-500 mb-2 text-left">
                    Full Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Marcus Rashford"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-white dark:bg-[#121212] border border-neutral-300 dark:border-white/5 rounded-xl py-2 px-3.5 text-xs focus:outline-none focus:border-red-600 dark:focus:border-red-500 text-neutral-900 dark:text-white placeholder:text-neutral-400"
                  />
                </div>

                <div>
                  <label className="block text-[9.5px] font-mono font-bold uppercase tracking-wider text-neutral-500 mb-2 text-left">
                    Jersey Number
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 10"
                    value={jerseyNumber}
                    onChange={(e) => setJerseyNumber(e.target.value)}
                    className="w-full bg-white dark:bg-[#121212] border border-neutral-300 dark:border-white/5 rounded-xl py-2 px-3.5 text-xs focus:outline-none focus:border-red-600 dark:focus:border-red-500 text-neutral-900 dark:text-white placeholder:text-neutral-400"
                  />
                </div>

                <div>
                  <label className="block text-[9.5px] font-mono font-bold uppercase tracking-wider text-neutral-500 mb-2 text-left">
                    Position
                  </label>
                  <select
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                    className="w-full bg-white dark:bg-[#121212] border border-neutral-300 dark:border-white/5 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-red-600 dark:focus:border-red-500 text-neutral-900 dark:text-white cursor-pointer font-medium"
                  >
                    {positionsList.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col justify-end">
                  <label className="inline-flex items-center gap-2 cursor-pointer py-2.5">
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      className="rounded border-neutral-300 dark:border-white/10 text-red-600 focus:ring-red-500 w-4 h-4 accent-red-600 cursor-pointer"
                    />
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400 select-none">
                      Lineup Active
                    </span>
                  </label>
                </div>
              </div>

              {/* Login Credentials Setup */}
              <div className="border-t border-neutral-200 dark:border-white/5 pt-4 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-left">
                  <div>
                    <h4 className="text-[10px] font-mono font-bold uppercase tracking-wider text-red-650 dark:text-red-500 flex items-center gap-1">
                      <Key className="w-3.5 h-3.5" /> Login Authentication Secrets
                    </h4>
                    <p className="text-[10px] text-neutral-400">Set custom login coordinates or click to auto-generate.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const first = name.trim().split(' ')[0].toLowerCase().replace(/[^a-z0-9]/g, '') || 'athlete';
                      const randomDigits = Math.floor(1000 + Math.random() * 9000);
                      const generatedPass = `${first.toUpperCase()}@${randomDigits}`;
                      setAddEmail(`${first}.slams.sportclub@gmail.com`);
                      setAddPassword(generatedPass);
                    }}
                    className="self-start sm:self-center px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white font-mono text-[9px] font-bold uppercase rounded-xl flex items-center gap-1.5 shadow-sm hover:shadow-red-600/10 transition-all cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3 text-white" /> Auto-Generate
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                  <div>
                    <label className="block text-[9.5px] font-mono font-bold uppercase tracking-wider text-neutral-500 mb-2">
                      Access Email <span className="text-[8px] text-neutral-400 font-normal select-none">(Optional - Blank auto-generates)</span>
                    </label>
                    <input
                      type="email"
                      placeholder="e.g. name.slams.sportclub@gmail.com"
                      value={addEmail}
                      onChange={(e) => setAddEmail(e.target.value)}
                      className="w-full bg-white dark:bg-[#121212] border border-neutral-300 dark:border-white/5 rounded-xl py-2 px-3.5 text-xs focus:outline-none focus:border-red-600 dark:focus:border-red-500 text-neutral-900 dark:text-white placeholder:text-neutral-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[9.5px] font-mono font-bold uppercase tracking-wider text-neutral-500 mb-2">
                      Portal Password <span className="text-[8px] text-neutral-400 font-normal select-none">(Optional - Blank auto-generates)</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. name@sportclub"
                      value={addPassword}
                      onChange={(e) => setAddPassword(e.target.value)}
                      className="w-full bg-white dark:bg-[#121212] border border-neutral-300 dark:border-white/5 rounded-xl py-2 px-3.5 text-xs focus:outline-none focus:border-red-600 dark:focus:border-red-500 text-neutral-900 dark:text-white placeholder:text-neutral-400/80"
                    />
                  </div>
                </div>
              </div>

              {errorMsg && (
                <div className="p-3 bg-red-100 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/40 rounded-lg text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="flex justify-end gap-2.5 pt-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    setErrorMsg('');
                  }}
                  className="px-4.5 py-2 bg-neutral-200 hover:bg-neutral-300 dark:bg-[#151515] dark:hover:bg-[#202020] text-neutral-800 dark:text-neutral-250 font-bold text-xs rounded-xl transition-all uppercase tracking-wide cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl transition-all uppercase tracking-wide cursor-pointer"
                >
                  Save Player Profile
                </button>
              </div>
            </form>
          )}

          {/* Roster Grid Table */}
          <div className="bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 rounded-[20px] overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-neutral-50 dark:bg-[#0B0B0B] border-b border-neutral-200 dark:border-white/5 text-[9.5px] font-mono uppercase tracking-widest text-neutral-400 font-bold">
                    <th className="px-6 py-4">Player</th>
                    <th className="px-6 py-4">Jersey #</th>
                    <th className="px-6 py-4">Position</th>
                    <th className="px-6 py-4 text-center">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800 text-sm">
                  {players.map((p) => {
                    const isEditing = editingId === p.id;
                    return (
                      <tr 
                        key={p.id} 
                        id={`player-row-${p.id}`}
                        className="hover:bg-neutral-50/50 dark:hover:bg-neutral-950/30 transition-colors"
                      >
                        {/* Column 1: Identity */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div 
                              className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-white shadow-inner font-mono text-xs"
                              style={{ backgroundColor: p.avatarColor }}
                            >
                              {p.name.split(' ').map(n=>n[0]).join('')}
                            </div>
                            {isEditing ? (
                              <input
                                type="text"
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                className="bg-white dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-800 rounded-md py-1 px-2.5 text-sm focus:outline-none focus:border-red-600 dark:focus:border-red-500 text-neutral-900 dark:text-white"
                              />
                            ) : (
                              <div>
                                <p className="font-semibold text-neutral-900 dark:text-white">{p.name}</p>
                                <p className="text-[10px] font-mono text-neutral-400">UID: {p.id.toUpperCase()}</p>
                              </div>
                            )}
                          </div>
                        </td>

                        {/* Column 2: Jersey */}
                        <td className="px-6 py-4 whitespace-nowrap font-mono">
                          {isEditing ? (
                            <input
                              type="number"
                              value={editJersey}
                              onChange={(e) => setEditJersey(e.target.value)}
                              className="w-16 bg-white dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-800 rounded-md py-1 px-2 text-sm focus:outline-none focus:border-red-600 dark:focus:border-red-500 text-neutral-900 dark:text-white"
                            />
                          ) : (
                            <span className="font-bold text-red-600 dark:text-red-550 text-lg">
                              #{p.jerseyNumber}
                            </span>
                          )}
                        </td>

                        {/* Column 3: Position */}
                        <td className="px-6 py-4 whitespace-nowrap text-neutral-600 dark:text-neutral-400 uppercase font-mono text-xs">
                          {isEditing ? (
                            <select
                              value={editPosition}
                              onChange={(e) => setEditPosition(e.target.value)}
                              className="bg-white dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-800 rounded-md py-1 px-2 text-sm focus:outline-none focus:border-red-600 dark:focus:border-red-500 text-neutral-900 dark:text-white"
                            >
                              {positionsList.map((pos) => (
                                <option key={pos} value={pos}>{pos}</option>
                              ))}
                            </select>
                          ) : (
                            p.position
                          )}
                        </td>

                        {/* Column 4: Status badge */}
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          {isEditing ? (
                            <label className="inline-flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={editIsActive}
                                onChange={(e) => setEditIsActive(e.target.checked)}
                                className="rounded text-red-600 accent-red-650"
                              />
                              <span className="text-xs font-mono uppercase text-neutral-600">Active</span>
                            </label>
                          ) : p.isApproved === false ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400 border border-amber-200 dark:border-amber-900/35 animate-pulse">
                              🔒 PENDING
                            </span>
                          ) : p.isActive ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-400 border border-green-200 dark:border-green-900/30">
                              <span className="w-1 h-1 rounded-full bg-green-500" /> ACTIVE
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-neutral-100 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400 border border-neutral-200 dark:border-neutral-700/60">
                              <span className="w-1 h-1 rounded-full bg-neutral-400" /> INACTIVE
                            </span>
                          )}
                        </td>

                        {/* Column 5: Action buttons */}
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          {isEditing ? (
                            <div className="flex justify-end gap-1.5">
                              <button
                                onClick={() => saveEdit(p.id)}
                                className="p-1.5 bg-green-600 hover:bg-green-700 text-white rounded-md transition-colors cursor-pointer"
                                title="Save Changes"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button
                                onClick={cancelEditing}
                                className="p-1.5 bg-neutral-200 hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 rounded-md transition-colors cursor-pointer"
                                title="Cancel"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <div className="flex justify-end items-center gap-2">
                              {p.isApproved === false && (
                                <button
                                  onClick={() => onUpdatePlayer(p.id, { isApproved: true })}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-sm animate-bounce hover:animate-none"
                                  title="Approve Player Registration"
                                >
                                  <Check className="w-3.5 h-3.5" /> Approve
                                </button>
                              )}
                              <button
                                onClick={() => startEditing(p)}
                                className="p-1.5 bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-600 dark:text-white rounded-md transition-colors cursor-pointer"
                                title="Edit Player"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => onDeletePlayer(p.id)}
                                className="p-1.5 bg-red-100 hover:bg-red-200 dark:bg-red-950/50 text-red-600 dark:text-red-400 rounded-md transition-colors cursor-pointer"
                                title="Delete Player"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </React.Fragment>
      ) : subTab === 'credentials' ? (
        /* Render Credentials Vault panel */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-[fadeIn_0.4s_ease-out]" id="credential-vault-container">
          {/* LEFT: ATHLETE SELECTION PANEL */}
          <div className="lg:col-span-5 bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 shadow-sm rounded-2xl p-5 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-neutral-200 dark:border-white/5">
              <div className="text-left">
                <h3 className="font-sans font-black text-xs uppercase tracking-wider text-red-600 dark:text-red-500">Athlete Selection</h3>
                <p className="text-[10px] text-neutral-450">Click an athlete to secure lock credentials.</p>
              </div>

              {/* Force regenerate all option */}
              <button
                type="button"
                onClick={handleGenerateAllDetails}
                className="px-2.5 py-1.5 bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-600 dark:text-neutral-300 font-mono text-[9px] font-bold uppercase rounded-lg border border-neutral-300 dark:border-white/10 flex items-center gap-1 transition-all cursor-pointer"
                title="Generates default ending '.slams.sportclub@gmail.com' email & username@sportclub password for all roster items."
              >
                <RefreshCw className="w-3 h-3 text-red-500" />
                Auto-Gen All
              </button>
            </div>

            {/* Search filter for credentials check */}
            {players.length > 0 && (
              <div className="relative pt-1 pb-1">
                <input
                  type="text"
                  placeholder="🔍 Search athlete name to counter-check..."
                  value={searchCredQuery}
                  onChange={(e) => setSearchCredQuery(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-[#0A0A0A] border border-neutral-250 dark:border-white/5 rounded-xl py-2 px-3 text-xs text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:border-red-650"
                />
              </div>
            )}

            <div className="space-y-2 max-h-[450px] overflow-y-auto pr-1">
              {players.length === 0 ? (
                <p className="text-xs text-neutral-400 py-6 text-center">No athletes on the roster yet.</p>
              ) : players.filter(p => p.name.toLowerCase().includes(searchCredQuery.toLowerCase())).length === 0 ? (
                <p className="text-xs text-neutral-400 py-6 text-center font-mono">No matching athletes found.</p>
              ) : (
                players
                  .filter(p => p.name.toLowerCase().includes(searchCredQuery.toLowerCase()))
                  .map((p) => {
                    const isSelected = p.id === selectedCredPlayerId;
                    const hasCreds = p.email && p.password;
                    return (
                    <button
                      key={p.id}
                      onClick={() => {
                        setSelectedCredPlayerId(p.id);
                        setCredSuccessMsg('');
                      }}
                      className={`w-full text-left p-3.5 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-red-500/10 border-red-500 dark:border-red-600'
                          : 'bg-neutral-50 hover:bg-neutral-100 dark:bg-[#151515]/30 dark:hover:bg-[#181818] border-neutral-200 dark:border-neutral-850'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className="w-7 h-7 rounded-full flex items-center justify-center font-bold text-white text-[11px] shrink-0"
                          style={{ backgroundColor: p.avatarColor }}
                        >
                          {p.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div className="min-w-0 text-left">
                          <p className="text-xs font-bold text-neutral-900 dark:text-white truncate leading-tight">{p.name}</p>
                          <p className="text-[9px] font-mono text-neutral-400 mt-0.5 truncate uppercase">
                            #{p.jerseyNumber} • {p.position} {p.sportCategory ? `• ${p.sportCategory}` : ''}
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0">
                        {hasCreds ? (
                          <span className="px-2 py-0.5 rounded text-[8.5px] font-mono font-bold bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-400 border border-green-200 dark:border-green-900/30" title="Email & password locked">
                            🔑 SET
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[8.5px] font-mono font-bold bg-amber-105 bg-amber-100 text-amber-800 dark:bg-amber-950/25 dark:text-amber-400 border border-amber-200 dark:border-amber-900/30 animate-pulse" title="Requires login setup">
                            ⚠️ NEED SETUP
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* RIGHT: CONFIGURATION CONTROL DECK */}
          <div className="lg:col-span-7 bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 shadow-sm rounded-2xl p-6 flex flex-col justify-between">
            {selectedPlayer ? (
              <div className="space-y-5 text-left">
                {/* ID Header card */}
                <div className="p-4 bg-neutral-50 dark:bg-[#151515]/50 border border-neutral-200 dark:border-white/5 rounded-2xl flex items-center gap-4">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center font-black text-white text-md shrink-0"
                    style={{ backgroundColor: selectedPlayer.avatarColor }}
                  >
                    {selectedPlayer.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h4 className="font-sans font-black text-sm uppercase text-neutral-900 dark:text-white leading-tight italic">{selectedPlayer.name}</h4>
                    <p className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider mt-0.5">
                      UID: {selectedPlayer.id.toUpperCase()} • JERSEY #{selectedPlayer.jerseyNumber}
                    </p>
                  </div>
                </div>

                {/* Sub configuration form fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Category selections */}
                  <div>
                    <label className="block text-[9.5px] font-mono font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500 mb-1.5">
                      Sports Category
                    </label>
                    <select
                      value={credSportCategory}
                      onChange={(e) => setCredSportCategory(e.target.value)}
                      className="w-full bg-neutral-50 dark:bg-[#0A0A0A] border border-neutral-300 dark:border-white/10 rounded-xl py-2 px-3 text-xs text-neutral-900 dark:text-white font-medium cursor-pointer"
                    >
                      <option value="Football">Football / Soccer</option>
                      <option value="Basketball">Basketball</option>
                      <option value="Athletics">Athletics / Track</option>
                      <option value="Rugby">Rugby Association</option>
                      <option value="Lawn Tennis">Lawn Tennis</option>
                      <option value="Futsal">Futsal Club</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[9.5px] font-mono font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500 mb-1.5">
                      Dietary Nutrition Goal
                    </label>
                    <select
                      value={credDietCategory}
                      onChange={(e) => setCredDietCategory(e.target.value)}
                      className="w-full bg-neutral-50 dark:bg-[#0A0A0A] border border-neutral-300 dark:border-white/10 rounded-xl py-2 px-3 text-xs text-neutral-900 dark:text-white font-medium cursor-pointer"
                    >
                      <option value="High-Protein">High-Protein (Muscle)</option>
                      <option value="Keto Fats">Low Carb Keto Fats</option>
                      <option value="Endurance">Endurance / Fast Carbs</option>
                      <option value="Shredding Diet">Shredding Lean Cuts</option>
                      <option value="Plant-Based">Plant-Based Greens</option>
                    </select>
                  </div>
                </div>

                {/* Email Address config ending with jams.sportclub@gmail.com */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="flex items-center gap-1 text-[9.5px] font-mono font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                      <Mail className="w-3 h-3 text-red-500" /> EMAIL ADDRESS PROFILE
                    </label>
                    <span className="text-[8px] font-mono text-neutral-450 uppercase tracking-widest leading-none">ends with `.slams.sportclub@gmail.com`</span>
                  </div>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="e.g. marcus.slams.sportclub@gmail.com"
                      value={credEmail}
                      onChange={(e) => setCredEmail(e.target.value)}
                      className="w-full bg-neutral-50 dark:bg-[#0A0A0A] border border-neutral-300 dark:border-white/10 rounded-xl py-2.5 px-3.5 text-xs text-neutral-900 dark:text-white font-mono focus:outline-none focus:border-red-500"
                    />
                  </div>
                  {/* Presets buttons below email form */}
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    <span className="text-[8px] font-mono font-bold uppercase text-neutral-450 dark:text-neutral-500 self-center">Suffix Options based on Name / Category:</span>
                    <button
                      type="button"
                      onClick={() => {
                        const first = selectedPlayer.name.trim().split(' ')[0].toLowerCase().replace(/[^a-z0-9]/g, '');
                        setCredEmail(`${first}.slams.sportclub@gmail.com`);
                      }}
                      className="px-2 py-1 bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-[9px] font-mono text-neutral-600 dark:text-neutral-300 rounded uppercase font-bold cursor-pointer"
                    >
                      username.slams...
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const first = selectedPlayer.name.trim().split(' ')[0].toLowerCase().replace(/[^a-z0-9]/g, '');
                        const sport = credSportCategory.toLowerCase().replace(/[^a-z0-9]/g, '');
                        setCredEmail(`${first}.${sport}.slams.sportclub@gmail.com`);
                      }}
                      className="px-2 py-1 bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-[9px] font-mono text-neutral-600 dark:text-neutral-300 rounded uppercase font-bold cursor-pointer"
                    >
                      username.category.slams...
                    </button>
                  </div>
                </div>

                {/* Password Configuration */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="flex items-center gap-1 text-[9.5px] font-mono font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                      <Lock className="w-3 h-3 text-red-500" /> SECURE CLUB PASSWORD
                    </label>
                  </div>
                  <div className="relative">
                    <input
                      type={showPass ? 'text' : 'password'}
                      placeholder="e.g. marcus@sportclub"
                      value={credPassword}
                      onChange={(e) => setCredPassword(e.target.value)}
                      className="w-full bg-neutral-50 dark:bg-[#0A0A0A] border border-neutral-300 dark:border-white/10 rounded-xl py-2.5 px-3.5 text-xs text-neutral-900 dark:text-white font-mono focus:outline-none focus:border-red-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      className="absolute right-3.5 top-3 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 cursor-pointer"
                    >
                      {showPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  {/* Presets for Passwords */}
                  <div className="flex flex-wrap gap-1.5 pt-0.5 animate-fade-in">
                    <span className="text-[8px] font-mono font-bold uppercase text-neutral-455 dark:text-neutral-500 self-center">Auto-set Pattern:</span>
                    <button
                      type="button"
                      onClick={() => {
                        const first = selectedPlayer.name.trim().split(' ')[0].toLowerCase().replace(/[^a-z0-9]/g, '');
                        setCredPassword(`${first}@sportclub`);
                      }}
                      className="px-2 py-1 bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-[9px] font-mono text-neutral-600 dark:text-neutral-300 rounded uppercase font-bold cursor-pointer"
                    >
                      username@sportclub
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const first = selectedPlayer.name.trim().split(' ')[0].toLowerCase().replace(/[^a-z0-0]/g, '');
                        const sport = credSportCategory.toLowerCase().replace(/[^a-z0-0]/g, '');
                        setCredPassword(`${first}.${sport}@sportclub`);
                      }}
                      className="px-2 py-1 bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-[9px] font-mono text-neutral-600 dark:text-neutral-300 rounded uppercase font-bold cursor-pointer"
                    >
                      username.category@sportclub
                    </button>
                  </div>
                </div>

                {/* Permanent Allergy Warnings */}
                <div className="space-y-1.5">
                  <label className="flex items-center gap-1.5 text-[9.5px] font-mono font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500 animate-pulse" /> Allergy Warnings / Special Medical Instructions
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Tree nut allergies; Lactose intolerant; Gluten-free request. Leaves empty if none."
                    value={credAllergyNotes}
                    onChange={(e) => setCredAllergyNotes(e.target.value)}
                    className="w-full bg-neutral-50 dark:bg-[#0A0A0A] border border-neutral-300 dark:border-white/10 rounded-xl py-2.5 px-3.5 text-xs text-neutral-900 dark:text-white font-mono focus:outline-none focus:border-amber-500"
                  />
                  <p className="text-[9px] text-neutral-400">These will be stored permanently in the athlete's cloud profile and trigger the MealPass \"Allergy Alert\" safety beacon.</p>
                </div>

                {credSuccessMsg && (
                  <div className="p-3 bg-green-100 dark:bg-green-950/20 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-900/40 rounded-xl text-xs flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-green-500 flex-shrink-0" />
                    <span>{credSuccessMsg}</span>
                  </div>
                )}

                {/* Lock Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => handleAutoGenerateSingle(selectedPlayer)}
                    className="flex-1 py-3 px-4 bg-neutral-100 hover:bg-neutral-200 dark:bg-[#1a1a1a] dark:hover:bg-[#252525] text-neutral-750 dark:text-neutral-200 border border-neutral-300 dark:border-white/5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-red-500" />
                    Auto-Fill Single
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSaveCredentials(selectedPlayer.id)}
                    className="flex-1 py-3 px-4 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer animate-pulse"
                  >
                    <Lock className="w-4 h-4" />
                    Lock & Apply Credentials
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-12 text-center text-neutral-500 dark:text-neutral-400 font-mono text-xs">
                No players on the roster yet. Add players under the Roster tab.
              </div>
            )}

            {/* COPY ATHLETE CLIPBOARD PASS CARD FOR GIVING OUT */}
            {selectedPlayer && selectedPlayer.email && (
              <div className="mt-6 pt-4 border-t border-neutral-250 dark:border-white/5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="text-left">
                  <p className="text-[10px] font-mono text-red-600 dark:text-red-550 font-bold uppercase leading-none flex items-center gap-1">
                    <Key className="w-3 h-3 text-red-500" /> ATHLETE PASS CARD PINNED
                  </p>
                  <p className="text-[10px] text-neutral-450 mt-1">Copy and paste these secure credentials to give them out to the player.</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const text = `🏆 KIBAGARE SLAMS SC SECURE PORTAL PASS 🏆\n==========================================\nAthlete: ${selectedPlayer.name}\nJersey: #${selectedPlayer.jerseyNumber}\nField Position: ${selectedPlayer.position}\nSports Category: ${credSportCategory}\nDiet Prep Goal: ${credDietCategory}\n------------------------------------------\nEmail Portal Login: ${credEmail}\nClub Password: ${credPassword || `${selectedPlayer.name.trim().split(' ')[0].toLowerCase()}@sportclub`}\n==========================================\nPortal System Access: Active ⚡`;
                    navigator.clipboard.writeText(text);
                    setCopySuccessId(selectedPlayer.id);
                    setTimeout(() => setCopySuccessId(null), 2500);
                  }}
                  className="px-4.5 py-2.5 bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-900 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-200 text-xs font-bold uppercase tracking-wider rounded-xl border border-neutral-300 dark:border-white/5 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  {copySuccessId === selectedPlayer.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-green-500" />
                      <span>Copied Account Info!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-neutral-450" />
                      <span>Copy Account Credentials</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      ) : null}

      {subTab === 'performance' && (
        <PerformanceDashboard players={players} orders={orders} />
      )}

      {subTab === 'approvals' && (
        <div className="space-y-6 animate-[fadeIn_0.4s_ease-out]" id="coach-approvals-view">
          <div>
            <h2 className="text-xl font-sans font-black tracking-tight text-neutral-900 dark:text-white uppercase italic flex items-center gap-2">
              REGISTRATION APPROVAL BOARD <span className="text-[9px] font-mono text-neutral-400 not-italic">// SECURITY CLEARANCE</span>
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Review newly registered players or staff profiles requesting access to the team nutrition dashboards.</p>
          </div>

          {players.filter(p => p.isApproved === false).length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 shadow-xs max-w-xl mx-auto space-y-4">
              <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-950/20 text-green-600 dark:text-green-500 mx-auto flex items-center justify-center">
                <Check className="w-6 h-6" />
              </div>
              <h4 className="font-sans font-black text-md uppercase tracking-tight text-neutral-900 dark:text-white">All Profiles Approved</h4>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed max-w-sm mx-auto">
                There are no pending registrations waiting in the authorization queue at this time.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {players.filter(p => p.isApproved === false).map((p) => (
                <div 
                  key={p.id} 
                  className="bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 rounded-2xl p-5 shadow-xs flex flex-col justify-between space-y-4"
                >
                  <div className="flex items-start gap-4">
                    <div 
                      className="w-12 h-12 rounded-xl text-md font-sans font-black text-white italic flex items-center justify-center shrink-0 shadow-sm"
                      style={{ backgroundColor: p.avatarColor || '#dc2626' }}
                    >
                      {p.name.charAt(0)}{p.jerseyNumber}
                    </div>
                    <div className="space-y-1 truncate text-left">
                      <h4 className="font-sans font-black text-sm text-neutral-900 dark:text-white uppercase tracking-tight truncate">{p.name}</h4>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 font-mono">
                        Jersey #{p.jerseyNumber} • {p.position}
                      </p>
                      <p className="text-[10px] text-neutral-400 font-mono truncate">
                        {p.email || 'No email specified'}
                      </p>
                    </div>
                  </div>

                  <div className="p-3 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200/50 dark:border-white/5 rounded-xl space-y-1.5 text-left">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-neutral-400 uppercase font-mono">Diet preferences</span>
                      <span className="font-bold text-neutral-700 dark:text-neutral-300">{p.dietCategory || 'High-Protein'}</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-neutral-400 uppercase font-mono">Sport Category</span>
                      <span className="font-bold text-neutral-700 dark:text-neutral-300">{p.sportCategory || 'Football'}</span>
                    </div>
                    {p.playerAllergyNotes && (
                      <div className="pt-1.5 border-t border-dashed border-neutral-200 dark:border-white/10 mt-1.5">
                        <p className="text-[8px] font-mono font-bold text-amber-600 dark:text-amber-400 uppercase">ALLERGIES / SPECIAL NOTES:</p>
                        <p className="text-[10px] text-neutral-500 dark:text-neutral-400 italic mt-0.5">{p.playerAllergyNotes}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => onUpdatePlayer(p.id, { isApproved: true })}
                      className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <Check className="w-4 h-4" /> Approve Access
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Are you sure you want to reject and delete registration for ${p.name}?`)) {
                          onDeletePlayer(p.id);
                        }
                      }}
                      className="py-2.5 px-3 bg-red-50 dark:bg-red-950/20 hover:bg-red-100 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200/20 rounded-xl transition-colors cursor-pointer flex items-center justify-center"
                      title="Reject & Delete Account"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {subTab === 'chat' && (
        <div className="space-y-6 animate-[fadeIn_0.4s_ease-out]" id="coach-crew-messaging-view">
          
          {/* SUMMARY HEADER CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 rounded-xl p-5 flex items-center justify-between">
              <div>
                <p className="text-[9px] font-mono text-neutral-400 uppercase tracking-widest leading-none">TOTAL INCOMING NOTIFICATIONS</p>
                <p className="text-3xl font-black text-neutral-900 dark:text-white mt-1.5 leading-none">{chatMessages.length}</p>
              </div>
              <div className="p-3 bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-500 rounded-xl">
                <MessageSquare className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 rounded-xl p-5 flex items-center justify-between">
              <div>
                <p className="text-[9px] font-mono text-neutral-400 uppercase tracking-widest leading-none">CHEF SHIFTS FILED</p>
                <p className="text-3xl font-black text-neutral-900 dark:text-white mt-1.5 leading-none">{chefWorkLogs.length}</p>
              </div>
              <div className="p-3 bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-500 rounded-xl">
                <Calendar className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 rounded-xl p-5 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-mono text-neutral-400 uppercase tracking-wide uppercase">TOTAL BUDGET REPORTS RECORDED</p>
                <p className="text-3xl font-black text-neutral-900 dark:text-white mt-1.5 leading-none">
                  {chatMessages.filter(m => m.type === 'budget').length}
                </p>
              </div>
              <div className="p-3 bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-500 rounded-xl">
                <Database className="w-5 h-5" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* CENTRAL INTERACTIVE COMMUNICATIONS STREAM */}
            <div className="lg:col-span-2 bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 rounded-2xl shadow-sm flex flex-col h-[520px]">
              
              {/* Header block */}
              <div className="px-5 py-4 border-b border-neutral-100 dark:border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse" />
                  <div>
                    <h3 className="font-sans font-black text-xs uppercase tracking-wider text-neutral-900 dark:text-white">Admin & Coach Hotline</h3>
                    <p className="text-[9px] font-mono text-neutral-400">COACH DISPATCHING MODE</p>
                  </div>
                </div>
                <Users className="w-4 h-4 text-neutral-400" />
              </div>

              {/* Chat Thread */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {chatMessages.map((msg) => {
                  const isMe = msg.sender === 'coach';
                  return (
                    <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} space-y-1`}>
                      <span className="text-[8px] font-mono font-bold text-neutral-400 uppercase tracking-widest px-1">
                        {msg.senderName} ({msg.sender.toUpperCase()})
                      </span>
                      
                      {msg.type === 'budget' && msg.budgetData ? (
                        <div className="bg-[#1A1A10] dark:bg-[#1A1A10] border-2 border-yellow-500 px-4 py-3.5 rounded-2xl max-w-sm space-y-3 shadow-xs">
                          <div className="flex items-center justify-between border-b border-yellow-500/25 pb-2 gap-4">
                            <span className="text-[9.5px] font-mono font-black uppercase text-amber-500 tracking-wider">
                              📊 BUDGET SUMMARY CARD
                            </span>
                            <span className={`text-[8.5px] font-mono font-extrabold px-1.5 py-0.5 rounded text-white shrink-0 ${
                              msg.budgetData.status === 'over' ? 'bg-red-650 bg-red-600' : 'bg-green-600'
                            }`}>
                              {msg.budgetData.status.toUpperCase()} LIMIT
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-3 text-center">
                            <div className="font-mono">
                              <span className="text-[8.5px] text-neutral-400 block font-bold leading-none">CAP LIMIT</span>
                              <span className="text-md font-black text-white italic leading-none block mt-1.5 pb-0.5">
                                KSh {msg.budgetData.totalBudgetLimit}
                              </span>
                            </div>
                            <div className="font-mono border-l border-white/5 pl-2">
                              <span className="text-[8.5px] text-neutral-400 block font-bold leading-none">ACTUAL COST</span>
                              <span className={`text-md font-black italic leading-none block mt-1.5 pb-0.5 ${
                                msg.budgetData.status === 'over' ? 'text-red-500' : 'text-green-500'
                              }`}>
                                KSh {msg.budgetData.actualCost.toFixed(2)}
                              </span>
                            </div>
                          </div>
                          <div className="text-[10px] font-mono font-extrabold text-[#EAE27B] text-center pt-1.5 border-t border-white/5 leading-tight">
                            Ordered Plates: {msg.budgetData.mealsCount} | Targeted Date: {msg.budgetData.date}
                          </div>
                        </div>
                      ) : (
                        <div className={`px-4 py-2.5 rounded-2xl text-xs max-w-md ${
                          isMe 
                            ? 'bg-red-600 text-white rounded-br-none shadow-sm' 
                            : 'bg-neutral-105 bg-neutral-100 dark:bg-neutral-900 text-neutral-800 dark:text-neutral-100 rounded-bl-none border border-neutral-200/50 dark:border-white/5'
                        }`}>
                          <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                        </div>
                      )}

                      <span className="text-[7.5px] font-mono text-neutral-400/95 tracking-widest uppercase">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  );
                })}

                {chatMessages.length === 0 && (
                  <div className="h-full flex flex-col items-center justify-center p-8 text-neutral-400 dark:text-neutral-500 font-mono text-xs">
                    <p>No active thread dispatches.</p>
                  </div>
                )}
              </div>

              {/* Chat text area submission */}
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!coachChatText.trim() || !onSendChatMessage) return;
                  onSendChatMessage({
                    sender: 'coach',
                    senderName: 'Coach Admin',
                    text: coachChatText.trim(),
                    type: 'general'
                  });
                  setCoachChatText('');
                }} 
                className="p-4 border-t border-neutral-100 dark:border-white/5 flex gap-2 bg-neutral-50/50 dark:bg-neutral-950/20"
              >
                <input
                  type="text"
                  placeholder="Type reply to chef or admin staff..."
                  value={coachChatText}
                  onChange={(e) => setCoachChatText(e.target.value)}
                  className="flex-1 text-xs px-3.5 py-2.5 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-white/5 rounded-xl text-neutral-800 dark:text-white focus:outline-none placeholder:text-neutral-500"
                />
                <button
                  type="submit"
                  className="px-4 bg-red-600 hover:bg-red-700 text-white rounded-xl flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4 shrink-0" />
                </button>
              </form>

            </div>

            {/* HIGH LEVEL HISTORY SHIFTS TRACKER IN RIGHT SIDEBAR */}
            <div className="lg:col-span-1 bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 p-5 rounded-2xl shadow-sm space-y-4 h-fit">
              <div className="flex items-center gap-1.5 border-b border-neutral-100 dark:border-white/5 pb-3">
                <History className="w-4 h-4 text-neutral-600" />
                <h3 className="font-sans font-black text-xs uppercase tracking-wider text-neutral-900 dark:text-white">Chef Work History</h3>
              </div>

              <p className="text-[11px] text-neutral-400 leading-relaxed font-sans">
                Review verified workforce reports and shift days documented by the kitchen staff. All entries are synced live.
              </p>

              <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
                {chefWorkLogs.map((log) => (
                  <div key={log.id} className="p-3 bg-neutral-50 dark:bg-neutral-900/40 border border-neutral-200/60 dark:border-white/5 rounded-xl space-y-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-mono text-[9px] font-black text-red-600 dark:text-red-500 bg-red-500/5 px-2 py-0.5 rounded">
                        {log.date}
                      </span>
                      <span className="text-[10px] font-sans font-extrabold text-neutral-450 dark:text-neutral-400">
                        {log.hoursWorked} hrs | {log.shiftType}
                      </span>
                    </div>
                    <p className="text-[11px] text-neutral-600 dark:text-neutral-300 italic">“{log.notes}”</p>
                    <div className="flex items-center gap-1.5">
                      <span className="px-1.5 py-0.5 rounded-full bg-red-500/5 border border-red-500/15 text-[8.5px] font-mono font-black text-red-600">
                        {log.badge}
                      </span>
                    </div>
                  </div>
                ))}

                {chefWorkLogs.length === 0 && (
                  <p className="text-xs font-mono text-neutral-405 dark:text-neutral-500 italic text-center py-4">No chef shifts logged yet in the ledger.</p>
                )}
              </div>
            </div>

          </div>
        </div>
      )}

      {errorMsg && editingId && (
        <div className="p-3 bg-red-100 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/40 rounded-lg text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
};
