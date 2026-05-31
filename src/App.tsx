/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Player, MenuItem, Order, OrderStatus, ChatMessage, ChefWorkLog } from './types';
import { INITIAL_PLAYERS, INITIAL_MENU_ITEMS, INITIAL_ORDERS, INITIAL_CHAT_MESSAGES, INITIAL_CHEF_LOGS } from './data';
import { ThemeToggle } from './components/ThemeToggle';
import { CoachPanel } from './components/CoachPanel';
import { PlayerPanel } from './components/PlayerPanel';
import { ChefPanel } from './components/ChefPanel';
import { LoginPage } from './components/LoginPage';
import { Shield, ShieldAlert, Users, ChefHat, LogOut, Award, Activity, Menu, X, ClipboardList, TrendingUp, Key, MessageSquare, Utensils, History } from 'lucide-react';
//import kibagareLogo from './assets/images/kibagare_logo_1780043907281.png';
import kibagareLogo from './assets/images/logo1.jpeg'
import {
  isLiveMode,
  seedDatabaseIfEmpty,
  subscribePlayers,
  subscribeMenuItems,
  subscribeOrders,
  subscribeChatMessages,
  addChatMessage,
  subscribeChefWorkLogs,
  addChefWorkLog,
  addOrSetPlayer,
  updatePlayerFields,
  deletePlayerProfile,
  addOrSetMenuItem,
  updateMenuItemFields,
  deleteMenuItemProfile,
  addOrderProfile,
  updateOrderStatusField,
  clearAllOrdersDatabase
} from './mongodb';

export default function App() {
  // Mobile UI Sidebar Toggle state
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Coach active sub-tab state for left sidebar control
  const [coachActiveTab, setCoachActiveTab] = useState<'roster' | 'credentials' | 'performance' | 'chat' | 'approvals'>('roster');

  // Chef active sub-tab state for left sidebar control
  const [chefActiveTab, setChefActiveTab] = useState<'pipeline' | 'history' | 'chat'>('pipeline');

  // Authentication states
  const [userRole, setUserRole] = useState<'coach' | 'player' | 'chef' | null>(() => {
    return localStorage.getItem('kibagare_user_role') as 'coach' | 'player' | 'chef' | null;
  });

  const [loggedInPlayerId, setLoggedInPlayerId] = useState<string | null>(() => {
    return localStorage.getItem('kibagare_logged_player_id');
  });

  // React states initialized from database
  const [players, setPlayers] = useState<Player[]>(INITIAL_PLAYERS);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(INITIAL_MENU_ITEMS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => INITIAL_CHAT_MESSAGES);
  const [chefWorkLogs, setChefWorkLogs] = useState<ChefWorkLog[]>(() => INITIAL_CHEF_LOGS);

  // Sync to database in real-time
  useEffect(() => {
    // Attempt database seed if live mode is newly defined and empty
    seedDatabaseIfEmpty();

    const unsubscribePlayers = subscribePlayers((loaded) => {
      if (loaded.length > 0 || isLiveMode) {
        setPlayers(loaded);
      }
    });
// Add this handler for deleting all chat messages
const handleDeleteAllChatMessages = async () => {
  if (window.confirm('⚠️ Delete ALL chat messages?\n\nThis action cannot be undone and will remove all conversation history from the channel.')) {
    try {
      // Call the API to delete all chat messages
      const { deleteAllChatMessages } = await import('./mongodb');
      await deleteAllChatMessages();
      
      // Clear local state
      setChatMessages([]);
      
      console.log('All chat messages cleared from database');
    } catch (error) {
      console.error('Failed to delete chat messages:', error);
      alert('Failed to delete chat messages. Please try again.');
    }
  }
};

// Add this handler for deleting individual orders
const handleDeleteOrder = async (orderId: string) => {
  try {
    const { deleteOrderById } = await import('./mongodb');
    await deleteOrderById(orderId);
    console.log('Order deleted successfully');
  } catch (error) {
    console.error('Failed to delete order:', error);
    alert('Failed to delete order. Please try again.');
  }
};
    const unsubscribeMenu = subscribeMenuItems((loaded) => {
      if (loaded.length > 0 || isLiveMode) {
        setMenuItems(loaded);
      }
    });

    const unsubscribeOrders = subscribeOrders((loaded) => {
      if (loaded.length > 0 || isLiveMode) {
        setOrders(loaded);
      }
    });

    const unsubscribeMessages = subscribeChatMessages((loaded) => {
      if (loaded.length > 0 || isLiveMode) {
        setChatMessages(loaded);
      }
    });

    const unsubscribeLogs = subscribeChefWorkLogs((loaded) => {
      if (loaded.length > 0 || isLiveMode) {
        setChefWorkLogs(loaded);
      }
    });

    return () => {
      unsubscribePlayers();
      unsubscribeMenu();
      unsubscribeOrders();
      unsubscribeMessages();
      unsubscribeLogs();
    };
  }, []);

  // LOGIN HANDLERS
  const handleLogin = (role: 'coach' | 'player' | 'chef', playerId?: string) => {
    setUserRole(role);
    localStorage.setItem('kibagare_user_role', role);
    if (role === 'player' && playerId) {
      setLoggedInPlayerId(playerId);
      localStorage.setItem('kibagare_logged_player_id', playerId);
    } else {
      setLoggedInPlayerId(null);
      localStorage.removeItem('kibagare_logged_player_id');
    }
  };

  const handleLogout = () => {
    setUserRole(null);
    setLoggedInPlayerId(null);
    localStorage.removeItem('kibagare_user_role');
    localStorage.removeItem('kibagare_logged_player_id');
  };

  const handleSendChatMessage = async (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    const newMsg: ChatMessage = {
      ...msg,
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      timestamp: new Date().toISOString()
    };
    await addChatMessage(newMsg);
  };

  const handleSaveChefWorkLog = async (log: Omit<ChefWorkLog, 'id'>) => {
    const newLog: ChefWorkLog = {
      ...log,
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`
    };
    await addChefWorkLog(newLog);
  };

  // COACH OPERATIONS (CRUD) - Returns the generated player id
  const handleAddPlayer = (newPlayerData: Omit<Player, 'id'>): string => {
    const newId = `p_${Math.random().toString(36).substr(2, 9)}`;
    const newPlayer: Player = {
      ...newPlayerData,
      id: newId,
    };
    addOrSetPlayer(newPlayer);
    return newId;
  };

  const handleUpdatePlayer = (id: string, updatedFields: Partial<Player>) => {
    updatePlayerFields(id, updatedFields);
  };

  const handleDeletePlayer = (id: string) => {
    deletePlayerProfile(id);
    if (loggedInPlayerId === id) {
      handleLogout();
    }
  };

  // PLAYER OPERATIONS
  const handlePlayerSubmitOrder = (
    newOrderData: Omit<Order, 'id' | 'orderDate' | 'status'>
  ) => {
    const newOrder: Order = {
      ...newOrderData,
      id: `ord_${Math.random().toString(36).substr(2, 9)}`,
      orderDate: new Date().toLocaleDateString(),
      status: 'pending',
    };
    addOrderProfile(newOrder);
  };

  // CHEF OPERATIONS
  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    updateOrderStatusField(orderId, status);
  };

  const handleToggleMenuAvailability = (menuId: string) => {
    const item = menuItems.find((m) => m.id === menuId);
    if (item) {
      updateMenuItemFields(menuId, { isAvailable: !item.isAvailable });
    }
  };

  const handleAddMenuItem = (newMealData: Omit<MenuItem, 'id' | 'isAvailable'>) => {
    const newId = `m_${Math.random().toString(36).substr(2, 9)}`;
    const newItem: MenuItem = {
      ...newMealData,
      id: newId,
      isAvailable: true,
    };
    addOrSetMenuItem(newItem);
  };

  const handleDeleteMenuItem = (id: string) => {
    deleteMenuItemProfile(id);
  };

  const handleUpdateMenuItem = (id: string, updatedFields: Partial<MenuItem>) => {
    updateMenuItemFields(id, updatedFields);
  };

  const handleClearAllOrders = () => {
    if (window.confirm('Reset all meal cards and empty the active kitchen pipeline summary?')) {
      clearAllOrdersDatabase();
    }
  };
// In App.tsx, add this handler function (around line 200-210, near other handler functions)

// Add this handler for deleting all chat messages
const handleDeleteAllChatMessages = async () => {
  if (window.confirm('⚠️ Delete ALL chat messages?\n\nThis action cannot be undone and will remove all conversation history from the channel.')) {
    try {
      // Clear local state
      setChatMessages([]);
      
      // If using MongoDB, you would also delete from database
      // You may need to implement a deleteAllChatMessages function in mongodb.ts
      // For now, this clears the local state
      console.log('All chat messages cleared');
    } catch (error) {
      console.error('Failed to delete chat messages:', error);
      alert('Failed to delete chat messages. Please try again.');
    }
  }
};
  // Render Login page if not authenticated
  if (!userRole) {
    return (
      <div className="min-h-screen transition-colors duration-300 bg-neutral-100 dark:bg-[#0A0A0A] text-neutral-900 dark:text-neutral-100 flex flex-col justify-between">
        <div className="w-full h-1.5 bg-red-650 bg-gradient-to-r from-red-600 via-red-500 to-red-700 shadow-md" />
        
        {/* Theme mode switcher access floating layout */}
        <header className="px-6 py-4 flex justify-between items-center max-w-7xl mx-auto w-full">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono font-bold tracking-widest text-neutral-400 dark:text-neutral-500 uppercase select-none">// SYSTEM ACCESS GATE</span>
          </div>
          <ThemeToggle />
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-4 w-full flex-grow flex items-center justify-center">
          <LoginPage 
            players={players} 
            onAddPlayer={handleAddPlayer} 
            onLogin={handleLogin} 
          />
        </main>

        <footer className="h-10 bg-red-655 bg-red-600 flex items-center px-4 sm:px-8 text-[10px] text-white font-bold uppercase tracking-[0.2em] justify-between select-none shadow-[0_-4px_10px_rgba(239,68,68,0.2)]">
          <span>Kibagare Slams Secure Gatekeeper Protocol</span>
          <span className="hidden sm:inline">2026 Season ACTIVE</span>
        </footer>
      </div>
    );
  }

  // Active statistics helper values for Side Information Feeds
  const sidebarParams = {
    totalSafeSpend: orders.reduce((sum, o) => sum + o.mealPrice, 0),
    activePlayersCount: players.filter(p => p.isActive).length,
    chefActiveQueue: orders.filter(o => o.status !== 'served').length,
    inServiceDishes: menuItems.filter(m => m.isAvailable).length,
    playerObj: loggedInPlayerId ? players.find(p => p.id === loggedInPlayerId) : null,
    myTotalOrders: loggedInPlayerId ? orders.filter(o => o.playerId === loggedInPlayerId).length : 0,
    myTotalSpend: loggedInPlayerId ? orders.filter(o => o.playerId === loggedInPlayerId).reduce((sum, o) => sum + o.mealPrice, 0) : 0,
  };

  return (
    <div className="min-h-screen transition-colors duration-300 bg-neutral-50 dark:bg-[#090909] text-neutral-900 dark:text-neutral-105 flex flex-col md:flex-row">
      
      {/* MOBILE HEADER BAR (Hidden on desktop) */}
      <div className="md:hidden w-full bg-white dark:bg-[#111] border-b border-neutral-200 dark:border-white/5 px-4 py-3 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2.5">
          <img 
            src={kibagareLogo} 
            alt="Kibagare Slums FC Logo" 
            className="w-10 h-10 object-contain shrink-0 filter drop-shadow-[0_2px_4px_rgba(239,68,68,0.25)]"
            referrerPolicy="no-referrer"
          />
          <div className="text-left">
            <h1 className="font-sans font-black text-xs uppercase tracking-tight text-neutral-950 dark:text-white leading-none">
              Kibagare Slams
            </h1>
            <span className="text-[9.5px] font-mono tracking-wider text-red-600 dark:text-red-500 uppercase font-black">
              {userRole === 'coach' && 'Coach Area'}
              {userRole === 'chef' && 'Chef Pantry'}
              {userRole === 'player' && 'Athlete Hub'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
          className="p-1.5 rounded-lg border border-neutral-200 dark:border-white/10 text-neutral-600 dark:text-neutral-300 hover:text-red-600 transition-colors cursor-pointer"
          aria-label="Toggle navigation menu"
        >
          {isMobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* COMPREHENSIVE NAVIGATION SIDEBAR */}
      {/* Hidden container backdrop on mobile when closed */}
      <aside 
        id="app-navigation-sidebar"
        className={`fixed inset-y-0 left-0 z-50 w-64 lg:w-72 bg-white dark:bg-[#121212] border-r border-neutral-200 dark:border-white/5 flex flex-col justify-between transition-transform duration-300 transform md:translate-x-0 md:fixed md:h-screen ${
          isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full justify-between">
          
          {/* Top content wrapper */}
          <div className="space-y-6 pt-5">
            
            {/* Logo and Brand header info */}
            <div className="px-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img 
                  src={kibagareLogo} 
                  alt="Kibagare Slums FC Logo" 
                  className="w-12 h-12 object-contain shrink-0 filter drop-shadow-[0_4px_10px_rgba(239,68,68,0.3)]"
                  referrerPolicy="no-referrer"
                />
                <div className="text-left select-none">
                  <h1 className="font-sans font-black text-[15px] tracking-tight text-neutral-950 dark:text-white uppercase leading-none italic">
                    Kibagare Slams
                  </h1>
                  <span className="text-[9px] font-mono tracking-widest text-neutral-400 dark:text-neutral-500 uppercase font-bold mt-1 block">
                    Sports Club SC
                  </span>
                </div>
              </div>

              {/* Mobile overlay close button */}
              <button 
                onClick={() => setIsMobileSidebarOpen(false)}
                className="md:hidden p-1 rounded-md text-neutral-400 hover:text-red-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Glowing Accent strip divider */}
            <div className="mx-6 h-0.5 bg-gradient-to-r from-red-600 via-red-400 to-transparent rounded-full opacity-65" />

            {/* LIVE PROFILE INDICATOR CONTAINER */}
            <div className="px-5">
              <span className="text-[8px] font-mono font-bold tracking-widest text-neutral-400 dark:text-neutral-500 uppercase block mb-2.5">// SECURITY PROFILE ACCESS</span>
              
              {userRole === 'coach' && (
                <div className="p-3 rounded-xl bg-red-500/5 dark:bg-red-600/5 border border-red-500/10 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-red-100 dark:bg-red-950/20 text-red-600 flex items-center justify-center shrink-0">
                    <Award className="w-4 h-4" />
                  </div>
                  <div className="truncate">
                    <p className="font-sans font-black text-xs text-neutral-900 dark:text-white uppercase leading-none tracking-tight">Coach Panel</p>
                    <span className="text-[9px] font-mono text-neutral-450 dark:text-neutral-500 uppercase block mt-1">Command Coordinator</span>
                  </div>
                </div>
              )}

              {userRole === 'chef' && (
                <div className="p-3 rounded-xl bg-red-500/5 dark:bg-red-600/5 border border-red-500/10 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-950/20 text-amber-600 flex items-center justify-center shrink-0">
                    <ChefHat className="w-4 h-4" />
                  </div>
                  <div className="truncate">
                    <p className="font-sans font-black text-xs text-neutral-900 dark:text-white uppercase leading-none tracking-tight">Chef de Cuisine</p>
                    <span className="text-[9px] font-mono text-neutral-450 dark:text-neutral-500 uppercase block mt-1">Pantry Operations</span>
                  </div>
                </div>
              )}

              {userRole === 'player' && sidebarParams.playerObj && (
                <div className="p-3 rounded-xl bg-neutral-105 border border-neutral-200 dark:border-white/5 flex items-center gap-3">
                  <div 
                    className="w-8 h-8 rounded-lg text-xs font-sans font-black text-white italic flex items-center justify-center shrink-0"
                    style={{ backgroundColor: sidebarParams.playerObj.avatarColor || '#dc2626' }}
                  >
                    {sidebarParams.playerObj.name?.charAt(0)}{sidebarParams.playerObj.jerseyNumber}
                  </div>
                  <div className="truncate">
                    <p className="font-sans font-black text-xs text-neutral-900 dark:text-white uppercase leading-none tracking-tight text-left">
                      {sidebarParams.playerObj.name}
                    </p>
                    <span className="text-[9px] font-mono text-neutral-450 dark:text-neutral-500 uppercase block mt-1 text-left">
                      #{sidebarParams.playerObj.jerseyNumber} • {sidebarParams.playerObj.position}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* REAL-TIME TELEMETRY SIDEBAR STATUS WIDGET */}
            <div className="px-5 space-y-3">
              <span className="text-[8px] font-mono font-bold tracking-widest text-neutral-400 dark:text-neutral-500 uppercase block">// KITCHEN FEED STATUS</span>
              
              <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-950/40 border border-neutral-200 dark:border-white/5 text-left space-y-3.5">
                {userRole === 'coach' && (
                  <>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-neutral-500 dark:text-neutral-400 font-mono text-[10px] uppercase">Roster Pool:</span>
                      <span className="font-mono font-bold text-neutral-900 dark:text-white bg-neutral-100 dark:bg-neutral-900 px-1.5 py-0.5 rounded">
                        {sidebarParams.activePlayersCount} active
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs whitespace-nowrap">
                      <span className="text-neutral-500 dark:text-neutral-400 font-mono text-[10px] uppercase">Overall Cost:</span>
                      <span className="font-mono font-bold text-red-650 text-red-600 dark:text-red-500 bg-red-500/5 px-1.5 py-0.5 rounded">
                        KSh {sidebarParams.totalSafeSpend.toFixed(2)}
                      </span>
                    </div>
                  </>
                )}

                {userRole === 'chef' && (
                  <>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-neutral-500 dark:text-neutral-400 font-mono text-[10px] uppercase">Active Queue:</span>
                      <span className={`font-mono font-black border px-1.5 py-0.5 rounded text-[10px] ${
                        sidebarParams.chefActiveQueue > 0 
                          ? 'bg-red-500/10 border-red-500/20 text-red-600' 
                          : 'bg-green-500/10 border-green-500/20 text-green-600'
                      }`}>
                        {sidebarParams.chefActiveQueue} pending
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-neutral-500 dark:text-neutral-400 font-mono text-[10px] uppercase">Dishes Active:</span>
                      <span className="font-mono font-bold text-neutral-900 dark:text-white bg-neutral-100 dark:bg-neutral-900 px-1.5 py-0.5 rounded">
                        {sidebarParams.inServiceDishes} stocked
                      </span>
                    </div>
                  </>
                )}

                {userRole === 'player' && (
                  <>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-neutral-500 dark:text-neutral-400 font-mono text-[10px] uppercase">My Meal Passes:</span>
                      <span className="font-mono font-bold text-neutral-950 dark:text-white bg-neutral-100 dark:bg-neutral-900 px-1.5 py-0.5 rounded">
                        {sidebarParams.myTotalOrders} orders
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-neutral-500 dark:text-neutral-400 font-mono text-[10px] uppercase">Pantry Limit:</span>
                      <span className="font-mono font-bold text-neutral-950 dark:text-white bg-neutral-100 dark:bg-neutral-900 px-1.5 py-0.5 rounded">
                        KSh {sidebarParams.myTotalSpend.toFixed(2)}
                      </span>
                    </div>
                  </>
                )}

                <div className="pt-2 border-t border-dotted border-neutral-200 dark:border-white/10 flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className={`w-1.5 h-1.5 rounded-full ${isLiveMode ? 'bg-emerald-500' : 'bg-amber-500 animate-[pulse_1.5s_infinite]'} shrink-0`} />
                    <span className="text-[9.5px] font-mono text-neutral-450 dark:text-neutral-400 font-medium">
                      {isLiveMode ? 'Live Database Active' : 'Sandbox Storage Active'}
                    </span>
                  </div>
                  {isLiveMode && (
                    <span className="text-[8px] bg-emerald-550/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/10 font-mono py-0.5 px-1 rounded uppercase tracking-wider font-extrabold scale-90">
                      Cloud sync
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* QUICK LINK SHORTCUT GUIDANCE */}
            {userRole === 'coach' && (
              <div className="px-5">
                <span className="text-[8px] font-mono font-bold tracking-widest text-neutral-400 dark:text-neutral-500 uppercase block mb-2">// COMMAND CHANNELS</span>
                <div className="space-y-1" id="coach-sidebar-navigation-modes">
                  <button
                    type="button"
                    onClick={() => {
                      setCoachActiveTab('roster');
                      setIsMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      coachActiveTab === 'roster'
                        ? 'bg-red-600 text-white shadow-md shadow-red-655/10'
                        : 'text-neutral-600 dark:text-neutral-350 hover:bg-neutral-105 dark:hover:bg-neutral-900 border border-transparent'
                    }`}
                  >
                    <Users className="w-4 h-4 shrink-0" />
                    <span>Roster Directory</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setCoachActiveTab('credentials');
                      setIsMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      coachActiveTab === 'credentials'
                        ? 'bg-red-600 text-white shadow-md shadow-red-655/10'
                        : 'text-neutral-600 dark:text-neutral-350 hover:bg-neutral-105 dark:hover:bg-neutral-900 border border-transparent'
                    }`}
                  >
                    <Key className="w-4 h-4 shrink-0" />
                    <span>Credential Vault</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setCoachActiveTab('performance');
                      setIsMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      coachActiveTab === 'performance'
                        ? 'bg-red-600 text-white shadow-md shadow-red-655/10'
                        : 'text-neutral-600 dark:text-neutral-350 hover:bg-neutral-105 dark:hover:bg-neutral-900 border border-transparent'
                    }`}
                  >
                    <TrendingUp className="w-4 h-4 shrink-0" />
                    <span>Athlete Performance</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setCoachActiveTab('approvals');
                      setIsMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center justify-between p-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      coachActiveTab === 'approvals'
                        ? 'bg-red-600 text-white shadow-md shadow-red-655/10'
                        : 'text-neutral-600 dark:text-neutral-350 hover:bg-neutral-105 dark:hover:bg-neutral-900 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <ShieldAlert className="w-4 h-4 shrink-0 text-amber-500" />
                      <span>Pending Approvals</span>
                    </div>
                    {players.filter(p => p.isApproved === false).length > 0 && (
                      <span className="bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 font-mono text-[9px] font-black px-1.5 py-0.5 rounded-full animate-pulse scale-90">
                        {players.filter(p => p.isApproved === false).length}
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setCoachActiveTab('chat');
                      setIsMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      coachActiveTab === 'chat'
                        ? 'bg-red-600 text-white shadow-md shadow-red-655/10'
                        : 'text-neutral-600 dark:text-neutral-350 hover:bg-neutral-105 dark:hover:bg-neutral-900 border border-transparent'
                    }`}
                  >
                    <div className="relative shrink-0 flex items-center justify-center">
                      <MessageSquare className="w-4 h-4" />
                      {chatMessages.length > 0 && (
                        <span className="absolute -top-1 -right-1 w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
                      )}
                    </div>
                    <span>Budget & Crew Chat</span>
                  </button>
                </div>
              </div>
            )}

            {userRole === 'chef' && (
              <div className="px-5">
                <span className="text-[8px] font-mono font-bold tracking-widest text-neutral-400 dark:text-neutral-500 uppercase block mb-2">// PANTRY CHANNELS</span>
                <div className="space-y-1" id="chef-sidebar-navigation-modes">
                  <button
                    type="button"
                    onClick={() => {
                      setChefActiveTab('pipeline');
                      setIsMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      chefActiveTab === 'pipeline'
                        ? 'bg-red-600 text-white shadow-md shadow-red-655/10'
                        : 'text-neutral-600 dark:text-neutral-350 hover:bg-neutral-105 dark:hover:bg-neutral-900 border border-transparent'
                    }`}
                  >
                    <Utensils className="w-4 h-4 shrink-0" />
                    <span>Kitchen Pipeline</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setChefActiveTab('history');
                      setIsMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      chefActiveTab === 'history'
                        ? 'bg-red-600 text-white shadow-md shadow-red-655/10'
                        : 'text-neutral-600 dark:text-neutral-350 hover:bg-neutral-105 dark:hover:bg-neutral-900 border border-transparent'
                    }`}
                  >
                    <History className="w-4 h-4 shrink-0" />
                    <span>Work History</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setChefActiveTab('chat');
                      setIsMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      chefActiveTab === 'chat'
                        ? 'bg-red-600 text-white shadow-md shadow-red-655/10'
                        : 'text-neutral-600 dark:text-neutral-350 hover:bg-neutral-105 dark:hover:bg-neutral-900 border border-transparent'
                    }`}
                  >
                    <div className="relative shrink-0 flex items-center justify-center">
                      <MessageSquare className="w-4 h-4" />
                      {chatMessages.length > 0 && (
                        <span className="absolute -top-1 -right-1 w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
                      )}
                    </div>
                    <span>Budget & Crew Chat</span>
                  </button>
                </div>
              </div>
            )}

            {userRole === 'player' && (
              <div className="px-5">
                <span className="text-[8px] font-mono font-bold tracking-widest text-neutral-400 dark:text-neutral-500 uppercase block mb-2">// QUICK SHORTCUTS</span>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 p-2 rounded-lg text-xs text-neutral-500 dark:text-neutral-450 hover:bg-neutral-50 dark:hover:bg-neutral-950 transition-colors select-none">
                    <ClipboardList className="w-3.5 h-3.5 shrink-0 text-red-605 text-red-600" />
                    <span className="font-medium">Direct Order Feed</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg text-xs text-neutral-500 dark:text-neutral-450 hover:bg-neutral-50 dark:hover:bg-neutral-950 transition-colors select-none">
                    <TrendingUp className="w-3.5 h-3.5 shrink-0 text-red-605 text-red-600" />
                    <span className="font-medium">Performance Track</span>
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* Lower bottom utilities block */}
          <div className="p-5 border-t border-neutral-200 dark:border-white/5 space-y-4">
            
            {/* Theme switcher */}
            <div className="flex items-center justify-between gap-3 p-1.5 bg-neutral-50 dark:bg-neutral-950 rounded-xl">
              <span className="text-[10px] font-mono text-neutral-400 dark:text-neutral-500 font-bold pl-1.5 uppercase select-none">SWAP MATRIX:</span>
              <ThemeToggle />
            </div>

            {/* Logout controller */}
            <button
              onClick={() => {
                setIsMobileSidebarOpen(false);
                handleLogout();
              }}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-neutral-100 hover:bg-neutral-200 dark:bg-[#1C0F0F] dark:hover:bg-red-650/15 text-neutral-600 hover:text-red-600 dark:text-red-400 border border-neutral-250 dark:border-red-950/20 rounded-xl transition-all font-black text-xs uppercase cursor-pointer"
            >
              <LogOut className="w-4 h-4 shrink-0 text-red-500" />
              <span>Log out Server</span>
            </button>
            
          </div>

        </div>
      </aside>

      {/* Side-menu Mobile overlay layer */}
      {isMobileSidebarOpen && (
        <div 
          onClick={() => setIsMobileSidebarOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 md:hidden"
        />
      )}

      {/* MAIN VIEWPORT WRAPPER (Squeezed to active side-navbar content depth on desktop) */}
      <div className="flex-1 flex flex-col md:pl-64 lg:pl-72 min-h-screen">
        
        {/* TOP GLOW ADAPTER */}
        <div className="w-full h-1 bg-red-605 bg-red-605 bg-red-600 hidden md:block select-none opacity-80" />

        {/* CORE WORKSPACE viewport */}
        <main className="flex-grow p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          
          {/* Render role-isolated workspace panels */}
          {userRole === 'coach' && (
            <div className="motion-fade-in animate-[fadeIn_0.5s_ease-out]">
              <CoachPanel
                players={players}
                orders={orders}
                onAddPlayer={handleAddPlayer}
                onUpdatePlayer={handleUpdatePlayer}
                onDeletePlayer={handleDeletePlayer}
                activeTab={coachActiveTab}
                onTabChange={setCoachActiveTab}
                chatMessages={chatMessages}
                onSendChatMessage={handleSendChatMessage}
                chefWorkLogs={chefWorkLogs}
              />
            </div>
          )}

          {userRole === 'player' && (
            <div className="motion-fade-in animate-[fadeIn_0.5s_ease-out]">
              {players.length === 0 ? (
                <div className="p-12 text-center rounded-2xl bg-white dark:bg-[#121212] border border-neutral-200 dark:border-red-600/20 shadow-sm max-w-xl mx-auto space-y-4">
                  <Shield className="w-12 h-12 text-red-600 mx-auto animate-bounce" />
                  <h3 className="font-sans font-black text-md uppercase tracking-tight">Kibagare Slams SC Roster is Empty</h3>
                  <p className="text-xs text-neutral-500 leading-relaxed max-w-sm mx-auto">
                    Roster database is active, but coaches must first register athletes inside the <strong>Coach Workspace</strong> or players must use register links.
                  </p>
                  <button
                    onClick={handleLogout}
                    className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-widest rounded-lg transition-colors cursor-pointer"
                  >
                    Return to portal to Create Profile
                  </button>
                </div>
              ) : (
                <PlayerPanel
                  players={players}
                  menuItems={menuItems}
                  orders={orders}
                  onSubmitOrder={handlePlayerSubmitOrder}
                  loggedInPlayerId={loggedInPlayerId || undefined}
                  onUpdatePlayer={handleUpdatePlayer}
                  onLogout={handleLogout}
                />
              )}
            </div>
          )}

          {userRole === 'chef' && (
            <div className="motion-fade-in animate-[fadeIn_0.5s_ease-out]">
              <ChefPanel
                orders={orders}
                menuItems={menuItems}
                players={players}
                activeTab={chefActiveTab}
                onTabChange={setChefActiveTab}
                onUpdateOrderStatus={handleUpdateOrderStatus}
                onToggleMenuAvailability={handleToggleMenuAvailability}
                onClearAllOrders={handleClearAllOrders}
                onAddMenuItem={handleAddMenuItem}
                onDeleteMenuItem={handleDeleteMenuItem}
                onUpdateMenuItem={handleUpdateMenuItem}
                chatMessages={chatMessages}
                onSendChatMessage={handleSendChatMessage}
                chefWorkLogs={chefWorkLogs}
                onSaveChefWorkLog={handleSaveChefWorkLog}
              />
            </div>
          )}

        </main>

        {/* EMBEDDED FOOTER - Highly polished flat base */}
        <footer className="h-10 bg-white dark:bg-[#111] border-t border-neutral-200 dark:border-white/5 flex items-center px-4 sm:px-8 text-[9px] text-neutral-500 font-bold uppercase tracking-[0.15em] justify-between select-none">
          <div className="flex gap-4 sm:gap-8">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" /> Server Status: kibagare_slams_sc_ok
            </span>
            <span className="hidden md:inline">Node Sync: 2026 Ready</span>
          </div>
          <div>Kibagare Slams Sport Club SC © 2024 - 2026</div>
        </footer>

      </div>

    </div>
  );
}
