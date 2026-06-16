/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Player } from '../types';
import kibagareLogo from '../assets/images/logo1.jpeg';
import { 
  Users, 
  ChefHat, 
  Shield, 
  Lock, 
  ArrowRight, 
  BadgeInfo, 
  Mail, 
  Phone, 
  Hash, 
  Activity, 
  Check, 
  Flame,
  Award
} from 'lucide-react';

interface LoginPageProps {
  players: Player[];
  onAddPlayer: (newPlayerData: Omit<Player, 'id'>) => string; // returns newly created player ID
  onLogin: (role: 'coach' | 'player' | 'chef', playerId?: string) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  players,
  onAddPlayer,
  onLogin,
}) => {
  const [activePortal, setActivePortal] = useState<'player' | 'coach' | 'chef'>('player');
  const [isRegistering, setIsRegistering] = useState(false);
  const [registrationPending, setRegistrationPending] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Player login state
  const [selectedPlayerId, setSelectedPlayerId] = useState(players[0]?.id || '');

  // New secure credential login states
  const [loginMethod, setLoginMethod] = useState<'credentials' | 'dropdown'>('credentials');
  const [typedEmail, setTypedEmail] = useState('');

  // Registration Form state
  const [regName, setRegName] = useState('');
  const [regJersey, setRegJersey] = useState('');
  const [regPosition, setRegPosition] = useState('Midfielder');
  const [regSport, setRegSport] = useState('Football');
  const [regDiet, setRegDiet] = useState('High-Protein');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regColor, setRegColor] = useState('#ef4444');

  const avatarColors = [
    '#ef4444', // Red
    '#dc2626', // Crimson
    '#b91c1c', // Dark Red
    '#ea580c', // Orange
    '#f59e0b', // Amber
    '#10b981', // Emerald
    '#06b6d4', // Cyan
    '#3b82f6', // Blue
    '#8b5cf6', // Violet
    '#ec4899', // Pink
  ];

  const handlePortalChange = (portal: 'player' | 'coach' | 'chef') => {
    setActivePortal(portal);
    setError('');
    setPassword('');
    setIsRegistering(false);
    setRegistrationPending(false);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (activePortal === 'coach') {
      if (password === 'coach123' || password === 'coach') {
        onLogin('coach');
      } else {
        setError('Incorrect Coaching Credentials. Try "coach123"');
      }
    } else if (activePortal === 'chef') {
      if (password === 'chef123' || password === 'chef') {
        onLogin('chef');
      } else {
        setError('Incorrect Chef Credentials. Try "chef123"');
      }
    } else if (activePortal === 'player') {
      if (loginMethod === 'credentials') {
        if (!typedEmail.trim()) {
          setError('Please enter your registered athlete email address.');
          return;
        }
        const found = players.find(p => p.email?.toLowerCase().trim() === typedEmail.toLowerCase().trim());
        if (!found) {
          setError('No athlete profile with that email is registered here. Verify details or contact your coach.');
          return;
        }
        // Match administrative password
        const correctPassword = found.password || `${found.name.trim().split(' ')[0].toLowerCase()}@sportclub`;
        if (password !== correctPassword && password !== 'player123' && password !== 'player') {
          setError('Incorrect Player password. Please verify credentials with your coach.');
          return;
        }

        // Verify admin/coach approval status
        if (found.isApproved === false) {
          setError('🔒 Your profile is currently pending approval from the admin/coach dashboard. Please wait for authorization.');
          return;
        }

        onLogin('player', found.id);
      } else {
        if (!selectedPlayerId) {
          setError('Please choose or register an athlete profile first.');
          return;
        }
        const found = players.find(p => p.id === selectedPlayerId);
        if (found) {
          const correctPassword = found.password || `${found.name.trim().split(' ')[0].toLowerCase()}@sportclub`;
          if (found.password && password !== found.password && password !== 'player123' && password !== 'player') {
            setError('This profile is secured. Please enter your password or use email login.');
            return;
          }

          // Verify admin/coach approval status
          if (found.isApproved === false) {
            setError('🔒 Your profile is currently pending approval from the admin/coach dashboard. Please wait for authorization.');
            return;
          }
        }
        onLogin('player', selectedPlayerId);
      }
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!regName.trim()) {
      setError('Player Full Name is required.');
      return;
    }
    const jerseyNum = parseInt(regJersey);
    if (isNaN(jerseyNum) || jerseyNum < 0 || jerseyNum > 99) {
      setError('Jersey Number must be a valid number between 0 and 99.');
      return;
    }

    // Register Player with isApproved set to false explicitly
    const newId = onAddPlayer({
      name: regName.trim(),
      jerseyNumber: jerseyNum,
      position: regPosition,
      isActive: true,
      avatarColor: regColor,
      sportCategory: regSport,
      dietCategory: regDiet,
      email: regEmail.trim() || undefined,
      phoneNumber: regPhone.trim() || undefined,
      isApproved: false, // Must wait for coach/admin approval
    });

    // Toggle registration pending screen with instructions, do not auto log in
    setSelectedPlayerId(newId);
    setIsRegistering(false);
    setRegistrationPending(true);

    // Clear registration fields
    setRegName('');
    setRegJersey('');
    setRegEmail('');
    setRegPhone('');
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-6 px-4 sm:px-6 lg:px-8" id="login-root">
      <div className="w-full max-w-4xl bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 shadow-2xl rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        
        {/* LEFT COLUMN: BRANDING HERO */}
        <div className="lg:col-span-5 bg-neutral-950 p-8 sm:p-12 relative flex flex-col justify-between overflow-hidden border-b lg:border-b-0 lg:border-r border-neutral-800">
          {/* Animated red stripe overlay */}
          <div className="absolute top-0 right-0 w-32 h-full bg-red-650 opacity-10 skew-x-[-15deg] translate-x-12 z-0" />
          <div className="absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-red-650 blur-[80px] opacity-25" />
          
          <div className="relative z-10 flex items-center gap-3">
            <img 
              src={kibagareLogo} 
              alt="Kibagare Slums FC Logo" 
              className="w-12 h-12 object-contain shrink-0 filter drop-shadow-[0_4px_10px_rgba(239,68,68,0.35)]"
              referrerPolicy="no-referrer"
            />
            <div>
              <p className="font-sans font-black text-xs tracking-widest text-red-500 uppercase italic">OFFICIAL HUB</p>
              <h1 className="font-sans font-black text-md text-white tracking-widest uppercase">KIBAGARE SLAMS</h1>
            </div>
          </div>

          <div className="my-12 relative z-10 text-left space-y-4">
            <h2 className="text-3xl sm:text-4xl font-black text-white leading-tight uppercase tracking-tight italic">
              Kibagare Slams <br />
              <span className="text-red-500 font-sans">Football club</span>
            </h2>
            <div className="w-12 h-1 bg-red-600 rounded"></div>
            <p className="text-xs text-neutral-400 leading-relaxed max-w-sm">
              Welcome to the Kibagare Slams food labs & roster panel. Align your nutrition, plan club budgets, and order tailored athletic meal passes instantly.
            </p>
          </div>

          <div className="relative z-10 border-t border-neutral-800/80 pt-6">
            <div className="flex items-center gap-3 text-neutral-400">
              <Award className="w-5 h-5 text-red-500" />
              <div className="text-left">
                <p className="text-[10px] font-mono uppercase tracking-widest font-bold text-neutral-300">ESTABLISHED MCMLXXXVI</p>
                <p className="text-[9px] font-mono text-neutral-500 uppercase">Athletic Excellence & Diet Systems</p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: INTERACTIVE FORM CONTAINER */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between" id="form-container">
          <div>
            {/* Tab Swappers */}
            <div className="grid grid-cols-3 gap-1 bg-neutral-100 dark:bg-[#080808] p-1.5 rounded-2xl border border-neutral-200 dark:border-white/5 mb-8">
              <button
                type="button"
                onClick={() => handlePortalChange('player')}
                className={`py-2.5 rounded-xl text-xs font-bold uppercase transition-all flex flex-col sm:flex-row items-center justify-center gap-1.5 cursor-pointer ${
                  activePortal === 'player'
                    ? 'bg-red-600 text-white shadow'
                    : 'text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Player</span>
              </button>
              
              <button
                type="button"
                onClick={() => handlePortalChange('coach')}
                className={`py-2.5 rounded-xl text-xs font-bold uppercase transition-all flex flex-col sm:flex-row items-center justify-center gap-1.5 cursor-pointer ${
                  activePortal === 'coach'
                    ? 'bg-red-600 text-white shadow'
                    : 'text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200'
                }`}
              >
                <Shield className="w-4 h-4" />
                <span>Coach</span>
              </button>

              <button
                type="button"
                onClick={() => handlePortalChange('chef')}
                className={`py-2.5 rounded-xl text-xs font-bold uppercase transition-all flex flex-col sm:flex-row items-center justify-center gap-1.5 cursor-pointer ${
                  activePortal === 'chef'
                    ? 'bg-red-600 text-white shadow'
                    : 'text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200'
                }`}
              >
                <ChefHat className="w-4 h-4" />
                <span>Chef</span>
              </button>
            </div>



            {/* Error Message banner */}
            {error && (
              <div className="mb-6 p-4 rounded-xl bg-red-100 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 text-red-600 dark:text-red-400 text-xs font-mono font-bold flex items-center gap-2 text-left">
                <span className="w-2 h-2 rounded-full bg-red-600 shrink-0 select-none animate-ping" />
                <span>{error}</span>
              </div>
            )}

            {/* PORTAL FORMS */}
            {activePortal === 'player' && registrationPending && (
              <div className="space-y-6 text-center py-6 animate-[fadeIn_0.3s_ease-out]">
                <div className="w-14 h-14 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 mx-auto flex items-center justify-center animate-pulse">
                  <Lock className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-sans font-black text-md uppercase tracking-tight text-neutral-900 dark:text-white">Awaiting Coach Approval</h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-2 max-w-sm mx-auto leading-relaxed">
                    Registration received! For security purposes, after filling in details, before you can access the athlete dashboard, the admin / coach will have to approve your membership.
                  </p>
                </div>
                <div className="p-4 bg-amber-50/50 dark:bg-amber-950/10 rounded-xl border border-amber-200/50 dark:border-amber-900/20 text-left">
                  <p className="text-[10px] font-mono font-bold text-amber-700 dark:text-amber-400 uppercase tracking-widest">VERIFICATION QUEUED</p>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1 font-mono leading-normal">
                    Please wait for approval. Once approved by the team administrator, you will be able to log in with your credentials.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setRegistrationPending(false)}
                  className="w-full py-3 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-neutral-900 font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow cursor-pointer text-center"
                >
                  Return to Login Screen
                </button>
              </div>
            )}

            {activePortal === 'player' && !isRegistering && !registrationPending && (
              <div className="space-y-6 text-left animate-[fadeIn_0.3s_ease-out]">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 pb-2 border-b border-neutral-100 dark:border-white/5">
                  <div>
                    <h3 className="font-sans font-black text-xs sm:text-sm uppercase tracking-tight text-neutral-900 dark:text-white">Player Meal & Club Access</h3>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">Enter credentials to authenticate, view metrics, and claim meal passes.</p>
                  </div>
                  
                  {/* Toggle button to select Login Method */}
                  <div className="inline-flex rounded-lg bg-neutral-100 dark:bg-[#0A0A0A] p-0.5 border border-neutral-200 dark:border-white/5 max-w-fit mt-1 sm:mt-0 select-none">
                    <button
                      type="button"
                      onClick={() => {
                        setLoginMethod('credentials');
                        setError('');
                      }}
                      className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase transition-all tracking-wider cursor-pointer ${
                        loginMethod === 'credentials'
                          ? 'bg-red-600 text-white shadow-sm'
                          : 'text-neutral-500 dark:text-neutral-400'
                      }`}
                    >
                      Email Lock
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLoginMethod('dropdown');
                        setError('');
                      }}
                      className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase transition-all tracking-wider cursor-pointer ${
                        loginMethod === 'dropdown'
                          ? 'bg-red-600 text-white shadow-sm'
                          : 'text-neutral-500 dark:text-neutral-400'
                      }`}
                    >
                      Roster List
                    </button>
                  </div>
                </div>

                <form onSubmit={handleLoginSubmit} className="space-y-5">
                  {loginMethod === 'credentials' ? (
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-mono font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-widest">
                        REGISTERED CLUB EMAIL ADDRESS
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-3.5 w-4 h-4 text-neutral-400" />
                        <input
                          type="email"
                          required
                          placeholder="e.g. username.slams.sportclub@gmail.com"
                          value={typedEmail}
                          onChange={(e) => setTypedEmail(e.target.value)}
                          className="w-full bg-neutral-50 dark:bg-[#080808] border border-neutral-200 dark:border-white/5 rounded-xl py-3 pl-11 pr-4 text-xs focus:outline-none focus:ring-1 focus:ring-red-600 text-neutral-900 dark:text-white font-mono placeholder:text-neutral-400"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-mono font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-widest">
                        SELECT YOUR RETRIEVABLE ROSTER ID
                      </label>
                      {players.length === 0 ? (
                        <div className="p-3 text-center border border-dashed rounded-xl border-neutral-300 text-xs text-neutral-500">
                          No athletes registered yet
                        </div>
                      ) : (
                        <select
                          value={selectedPlayerId}
                          onChange={(e) => setSelectedPlayerId(e.target.value)}
                          className="w-full bg-neutral-50 dark:bg-[#080808] border border-neutral-200 dark:border-white/5 rounded-xl py-3 px-4 text-xs focus:outline-none focus:ring-1 focus:ring-red-600 text-neutral-900 dark:text-white font-bold cursor-pointer transition-all"
                        >
                          {players.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} (#{p.jerseyNumber} — {p.position} {p.sportCategory ? `• ${p.sportCategory}` : ''}){p.isApproved === false ? ' (Pending Approval 🔒)' : ''}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  )}

                  <div>
                    <label className="block text-[10px] font-mono font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-widest mb-2">
                      SECURE PASSCODE / PASSWORD
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-3.5 w-4 h-4 text-neutral-400" />
                      <input
                        type="password"
                        placeholder="Enter password (e.g., username@sportclub) or standard passcode"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-neutral-50 dark:bg-[#080808] border border-neutral-200 dark:border-white/5 rounded-xl py-3 pl-11 pr-4 text-xs focus:outline-none focus:ring-1 focus:ring-red-600 text-neutral-900 dark:text-white font-mono placeholder-neutral-450"
                      />
                    </div>
                    {loginMethod === 'credentials' && (
                      <p className="text-[10px] text-neutral-400 mt-1 font-mono">
                        Password pattern default is: <strong>first-name@sportclub</strong>
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Authenticate Athlete</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>

                <div className="text-center pt-3 border-t border-neutral-105 dark:border-white/5">
                  <div className="flex items-start gap-2.5 text-left bg-neutral-50 dark:bg-neutral-900/40 p-3.5 rounded-xl border border-neutral-200/50 dark:border-white/5">
                    <BadgeInfo className="w-4 h-4 text-red-600 dark:text-red-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[10px] font-mono text-neutral-450 dark:text-neutral-400 font-bold uppercase">NEW ATHLETE ENROLLMENT</p>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400 leading-normal mt-0.5">
                        After approval from the coach, the coach will create your secure user login details, including your registered email and passwords. Please request credentials from the team office.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
   
            )}

            {activePortal === 'coach' && (
              <div className="space-y-6 text-left animate-[fadeIn_0.3s_ease-out]">
                <div>
                  <h3 className="font-sans font-black text-md uppercase tracking-tight text-neutral-900 dark:text-white">Coach Workspace Desk</h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                    Manage player databases, adjust team-level athletic rosters, and view real-time diet cards.
                  </p>
                </div>

                <form onSubmit={handleLoginSubmit} className="space-y-5">
                  <div>
                    <label className="block text-[10px] font-mono font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-widest mb-2">COACH CORNER PASSCODE</label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-3.5 w-4 h-4 text-neutral-400" />
                      <input
                        type="password"
                        required
                        placeholder="Enter Coach password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-neutral-50 dark:bg-[#080808] border border-neutral-200 dark:border-white/5 rounded-xl py-3 pl-11 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-red-600 text-neutral-900 dark:text-white font-mono"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Enter Coaching Workspace</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>

                <div className="p-4 rounded-xl bg-neutral-50 dark:bg-[#0A0A0A] border border-neutral-200 dark:border-white/5 flex items-start gap-3">
                  <BadgeInfo className="w-4 h-4 text-red-550 dark:text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] font-mono text-neutral-450 dark:text-neutral-400 font-bold uppercase">CREDENTIAL ASSISTANT</p>
                    <p className="text-xs text-neutral-500 mt-0.5 font-mono">Use the access password <span className="text-red-600 dark:text-red-500 font-bold"> </span> or simply <span className="text-red-600 dark:text-red-500 font-bold"> ##</span> to log in.</p>
                  </div>
                </div>
              </div>
            )}

            {activePortal === 'chef' && (
              <div className="space-y-6 text-left animate-[fadeIn_0.3s_ease-out]">
                <div>
                  <h3 className="font-sans font-black text-md uppercase tracking-tight text-neutral-900 dark:text-white">Chef Command Dispatch</h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                    Manage kitchen meal stock levels, update meal delivery states, and adjust nutritional budgets.
                  </p>
                </div>

                <form onSubmit={handleLoginSubmit} className="space-y-5">
                  <div>
                    <label className="block text-[10px] font-mono font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-widest mb-2">KITCHEN PIPELINE PASSCODE</label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-3.5 w-4 h-4 text-neutral-400" />
                      <input
                        type="password"
                        required
                        placeholder="Enter Chef password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-neutral-50 dark:bg-[#080808] border border-neutral-200 dark:border-white/5 rounded-xl py-3 pl-11 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-red-600 text-neutral-900 dark:text-white font-mono"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Enter Chef Panel</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>

                <div className="p-4 rounded-xl bg-neutral-50 dark:bg-[#0A0A0A] border border-neutral-200 dark:border-white/5 flex items-start gap-3">
                  <BadgeInfo className="w-4 h-4 text-red-550 dark:text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] font-mono text-neutral-450 dark:text-neutral-400 font-bold uppercase">CREDENTIAL ASSISTANT</p>
                    <p className="text-xs text-neutral-500 mt-0.5 font-mono">Use the access password <span className="text-red-600 dark:text-red-500 font-bold">##</span> or simply <span className="text-red-600 dark:text-red-500 font-bold">##</span> to log in.</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="text-center text-[9px] font-mono text-neutral-500 dark:text-neutral-500 border-t border-neutral-100 dark:border-white/5 pt-4 mt-8 uppercase tracking-widest leading-relaxed">
            Kibagare Slams Sport Club Secure Authentication Portal.<br />
            Strict food safety and session budgeting laws apply.
          </div>
        </div>

      </div>
    </div>
  );
};
