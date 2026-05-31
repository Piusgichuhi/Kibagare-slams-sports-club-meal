/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Order, MenuItem, OrderStatus, Player, ChatMessage, ChefWorkLog } from '../types';
import { 
  TrendingUp, Clock, Loader2, CheckCircle2, 
  Calculator, AlertTriangle, ToggleLeft, ToggleRight,
  TrendingDown, DollarSign, Users, Award, ChefHat, Eye,
  Plus, Trash2, Edit3, X, Sparkles, Utensils,
  Calendar, MessageSquare, Send, History,
  Bell, BellRing, Check, Trash, List, Grid3x3
} from 'lucide-react';
import { DigitalMealCard } from './DigitalMealCard';

interface ChefPanelProps {
  orders: Order[];
  menuItems: MenuItem[];
  players?: Player[];
  activeTab?: 'pipeline' | 'history' | 'chat';
  onTabChange?: (tab: 'pipeline' | 'history' | 'chat') => void;
  onUpdateOrderStatus: (id: string, status: OrderStatus) => void;
  onDeleteOrder?: (id: string) => void;
  onToggleMenuAvailability: (id: string) => void;
  onClearAllOrders: () => void;
  onAddMenuItem: (item: Omit<MenuItem, 'id' | 'isAvailable'>) => void;
  onDeleteMenuItem: (id: string) => void;
  onUpdateMenuItem: (id: string, item: Partial<MenuItem>) => void;
  chatMessages: ChatMessage[];
  onSendChatMessage: (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => Promise<void>;
  onDeleteAllChatMessages?: () => void;
  chefWorkLogs: ChefWorkLog[];
  onSaveChefWorkLog: (log: Omit<ChefWorkLog, 'id'>) => Promise<void>;
}

export const ChefPanel: React.FC<ChefPanelProps> = ({
  orders,
  menuItems,
  players = [],
  activeTab,
  onTabChange,
  onUpdateOrderStatus,
  onDeleteOrder,
  onToggleMenuAvailability,
  onClearAllOrders,
  onAddMenuItem,
  onDeleteMenuItem,
  onUpdateMenuItem,
  chatMessages = [],
  onSendChatMessage,
  onDeleteAllChatMessages,
  chefWorkLogs = [],
  onSaveChefWorkLog,
}) => {
  // Configured state mapped to parent or local fallback
  const [chefActiveSubTabState, setChefActiveSubTabState] = useState<'pipeline' | 'history' | 'chat'>('pipeline');
  const chefActiveSubTab = activeTab !== undefined ? activeTab : chefActiveSubTabState;
  const setChefActiveSubTab = onTabChange !== undefined ? onTabChange : setChefActiveSubTabState;
  const [budgetLimit, setBudgetLimit] = useState<number>(300);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterMealTime, setFilterMealTime] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'cards' | 'list'>('cards'); // Toggle between cards and list

  // Handle order deletion
  const handleDeleteOrder = (orderId: string, playerName: string, mealName: string) => {
    if (window.confirm(`Delete order for ${playerName} (${mealName})? This action cannot be undone.`)) {
      if (onDeleteOrder) {
        onDeleteOrder(orderId);
      } else {
        // Fallback: mark as deleted status if delete prop not provided
        onUpdateOrderStatus(orderId, 'deleted' as OrderStatus);
      }
    }
  };

  // Delete chat handler
  const handleDeleteChat = () => {
    if (window.confirm('⚠️ Delete ALL chat messages?\n\nThis action cannot be undone and will remove all conversation history from the channel.')) {
      if (onDeleteAllChatMessages) {
        onDeleteAllChatMessages();
      } else {
        console.warn('onDeleteAllChatMessages prop not provided - chat deletion unavailable');
        alert('Chat deletion feature is not configured. Please contact administrator.');
      }
    }
  };

  // Notification system state
  interface ChefNotification {
    id: string;
    type: 'critical' | 'warning' | 'info';
    title: string;
    message: string;
    timestamp: Date;
    isRead: boolean;
  }
  const [notifications, setNotifications] = useState<ChefNotification[]>([]);
  const [showNotifFeed, setShowNotifFeed] = useState(false);
  const [alertDismissed, setAlertDismissed] = useState(false);

  // Work history creation state
  const [isAddingWorkLog, setIsAddingWorkLog] = useState(false);
  const [logDate, setLogDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [logHours, setLogHours] = useState('8');
  const [logShiftType, setLogShiftType] = useState<'Breakfast' | 'Lunch' | 'Dinner' | 'Full Day'>('Full Day');
  const [logNotes, setLogNotes] = useState('');
  const [logBadge, setLogBadge] = useState<ChefWorkLog['badge']>('Premium Servings 🏅');

  // Messaging state
  const [chatInputMessage, setChatInputMessage] = useState('');

  // New States for Menu Stock and Item Management
  const [isAddingMeal, setIsAddingMeal] = useState(false);
  const [newMealName, setNewMealName] = useState('');
  const [newMealDesc, setNewMealDesc] = useState('');
  const [newMealPrice, setNewMealPrice] = useState('12.50');
  const [newMealCategory, setNewMealCategory] = useState<'breakfast' | 'lunch' | 'dinner'>('lunch');

  // Edit states
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editMealName, setEditMealName] = useState('');
  const [editMealDesc, setEditMealDesc] = useState('');
  const [editMealPrice, setEditMealPrice] = useState('');
  const [editMealCategory, setEditMealCategory] = useState<'breakfast' | 'lunch' | 'dinner'>('lunch');

  // Action Handlers for Work Logging and Messaging
  const handleSaveWorkLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!logNotes.trim()) {
      alert('Please fill in today’s work summary details.');
      return;
    }
    const hoursNum = parseFloat(logHours);
    if (isNaN(hoursNum) || hoursNum <= 0) {
      alert('Please input positive numeric hours.');
      return;
    }

    // Auto-calculate meal counts and actual expenditures on that specific date
    const matchingOrders = orders.filter(o => o.orderDate === logDate && o.status !== 'deleted');
    const mealsCount = matchingOrders.length;
    const spentCost = matchingOrders.reduce((acc, current) => acc + current.mealPrice, 0);

    onSaveChefWorkLog({
      date: logDate,
      hoursWorked: hoursNum,
      shiftType: logShiftType,
      notes: logNotes.trim(),
      badge: logBadge,
      completedMealsCount: mealsCount,
      totalCost: spentCost,
      createdAt: new Date().toISOString(),
    });

    setLogNotes('');
    setIsAddingWorkLog(false);
  };

  const handleSendChefChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInputMessage.trim()) return;

    onSendChatMessage({
      sender: 'chef',
      senderName: 'Chef de Cuisine',
      text: chatInputMessage.trim(),
      type: 'general'
    });

    setChatInputMessage('');
  };

  const handleSendBudgetReportInChat = (reportDate: string) => {
    const matchingOrders = orders.filter(o => o.orderDate === reportDate && o.status !== 'deleted');
    const mealsCount = matchingOrders.length;
    const actualCost = matchingOrders.reduce((acc, current) => acc + current.mealPrice, 0);
    const isOver = actualCost > budgetLimit;

    onSendChatMessage({
      sender: 'chef',
      senderName: 'Chef de Cuisine',
      type: 'budget',
      text: `Budget report finalized for Day: ${reportDate}. Total spent is $${actualCost.toFixed(2)}.`,
      budgetData: {
        date: reportDate,
        totalBudgetLimit: budgetLimit,
        actualCost: actualCost,
        mealsCount: mealsCount,
        status: isOver ? 'over' : actualCost > budgetLimit * 0.85 ? 'safe' : 'under'
      }
    });
  };

  // Action Handlers for menu management
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMealName.trim() || !newMealDesc.trim()) {
      alert('Please fill in both the meal name and recipe description.');
      return;
    }
    const priceNum = parseFloat(newMealPrice);
    if (isNaN(priceNum) || priceNum <= 0) {
      alert('Please enter a valid price greater than 0.');
      return;
    }
    onAddMenuItem({
      name: newMealName.trim(),
      description: newMealDesc.trim(),
      price: priceNum,
      category: newMealCategory,
    });
    setNewMealName('');
    setNewMealDesc('');
    setNewMealPrice('12.50');
    setNewMealCategory('lunch');
    setIsAddingMeal(false);
  };

  const startEdit = (item: MenuItem) => {
    setEditingItemId(item.id);
    setEditMealName(item.name);
    setEditMealDesc(item.description);
    setEditMealPrice(item.price.toString());
    setEditMealCategory(item.category);
  };

  const cancelEdit = () => {
    setEditingItemId(null);
  };

  const handleEditSubmit = (id: string) => {
    if (!editMealName.trim() || !editMealDesc.trim()) {
      alert('Please fill in both the meal name and ingredients list.');
      return;
    }
    const priceNum = parseFloat(editMealPrice);
    if (isNaN(priceNum) || priceNum <= 0) {
      alert('Please enter a valid price greater than 0.');
      return;
    }
    onUpdateMenuItem(id, {
      name: editMealName.trim(),
      description: editMealDesc.trim(),
      price: priceNum,
      category: editMealCategory,
    });
    setEditingItemId(null);
  };

  // Calculations - filter out deleted orders
  const activeOrders = orders.filter(o => o.status !== 'deleted');
  const uniquePlayersCount = new Set(activeOrders.map(o => o.playerId)).size;
  const totalOrdersCount = activeOrders.length;
  
  const pendingOrders = activeOrders.filter(o => o.status === 'pending');
  const preparingOrders = activeOrders.filter(o => o.status === 'preparing');
  const servedOrders = activeOrders.filter(o => o.status === 'served');

  const totalCost = activeOrders.reduce((acc, o) => acc + o.mealPrice, 0);
  const actualSpent = activeOrders
    .filter(o => o.status === 'served' || o.status === 'preparing')
    .reduce((acc, o) => acc + o.mealPrice, 0);

  const averageCostPerPlayer = uniquePlayersCount > 0 ? totalCost / uniquePlayersCount : 0;
  const isOverBudget = totalCost > budgetLimit;

  // Notification system logic
  const lastCostRef = React.useRef(totalCost);
  const lastBudgetRef = React.useRef(budgetLimit);

  React.useEffect(() => {
    const threshold = budgetLimit * 0.9;
    const isExceeded = totalCost >= threshold;
    const wasExceeded = lastCostRef.current >= lastBudgetRef.current * 0.9;

    if (isExceeded) {
      const percent = ((totalCost / budgetLimit) * 100).toFixed(0);
      const isOver = totalCost > budgetLimit;
      const title = isOver ? 'Budget Limit Exceeded!' : '90% Budget Threshold Warning';
      
      const shouldTrigger = !wasExceeded || 
                            Math.abs(totalCost - lastCostRef.current) > 1 || 
                            budgetLimit !== lastBudgetRef.current;

      if (shouldTrigger) {
        const newNotif: ChefNotification = {
          id: Math.random().toString(36).substring(2, 9),
          type: isOver ? 'critical' : 'warning',
          title: title,
          message: `Daily food expenditure ($${totalCost.toFixed(2)}) has reached ${percent}% of the set budget limit ($${budgetLimit}).`,
          timestamp: new Date(),
          isRead: false,
        };
        setNotifications(prev => {
          const hasDuplicate = prev.some(n => n.title === title && !n.isRead && n.message.includes(`reached ${percent}%`));
          if (hasDuplicate) return prev;
          return [newNotif, ...prev];
        });
        setAlertDismissed(false);
      }
    } else {
      if (wasExceeded) {
        setNotifications(prev => prev.map(n => n.title.includes('Budget') || n.title.includes('Threshold') ? { ...n, isRead: true } : n));
      }
    }

    lastCostRef.current = totalCost;
    lastBudgetRef.current = budgetLimit;
  }, [totalCost, budgetLimit]);

  // Filters logic - exclude deleted orders
  const filteredOrders = activeOrders.filter(o => {
    const statusMatch = filterStatus === 'all' || o.status === filterStatus;
    const timeMatch = filterMealTime === 'all' || o.mealTime === filterMealTime;
    return statusMatch && timeMatch;
  });

  const unreadNotifsCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="space-y-6" id="chef-panel-root">

      {/* HEADER TITLE & NOTIFICATION FEED */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 select-none relative z-25 text-left">
        <div>
          <h2 className="text-xl font-sans font-black tracking-tight text-neutral-900 dark:text-white uppercase italic flex items-center gap-2">
            Chef Operations Dashboard <span className="text-[9px] font-mono text-neutral-400 not-italic">// Kibagare Slams SC</span>
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Manage kitchen menus, athlete meal preparation pipelines, and direct budget plans.</p>
        </div>

        {/* NOTIFICATION CENTER */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setShowNotifFeed(!showNotifFeed)}
            className="w-full sm:w-auto px-4 py-2.5 bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 rounded-xl shadow-xs text-neutral-605 dark:text-neutral-400 hover:text-red-600 hover:border-red-500 hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-all flex items-center justify-center gap-2 text-xs font-black uppercase tracking-wider relative cursor-pointer"
          >
            {unreadNotifsCount > 0 ? (
              <BellRing className="w-4 h-4 text-red-655 animate-bounce" />
            ) : (
              <Bell className="w-4 h-4" />
            )}
            <span>Kitchen Alerts</span>
            {unreadNotifsCount > 0 && (
              <span className="bg-red-600 text-white font-mono font-black text-[9.5px] rounded-full w-5 h-5 flex items-center justify-center animate-pulse shrink-0 leading-none">
                {unreadNotifsCount}
              </span>
            )}
          </button>

          {/* NOTIFICATION FEED DROPDOWN */}
          {showNotifFeed && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 rounded-2xl shadow-xl p-4.5 z-30 animate-[fadeIn_0.2s_ease-out] space-y-4">
              <div className="flex items-center justify-between border-b border-neutral-100 dark:border-white/5 pb-2.5">
                <span className="text-[10px] font-mono uppercase tracking-widest font-black text-neutral-900 dark:text-white">Active Alerts Drawer</span>
                <div className="flex gap-2">
                  {unreadNotifsCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
                      }}
                      className="text-[9.5px] text-red-650 dark:text-red-400 font-mono font-bold hover:underline"
                    >
                      CLEAR ALL
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowNotifFeed(false)}
                    className="text-neutral-400 hover:text-neutral-650 text-xs font-bold font-mono"
                  >
                    CLOSE
                  </button>
                </div>
              </div>

              <div className="max-h-64 overflow-y-auto space-y-3 pr-1">
                {notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className={`p-3 rounded-xl border text-xs relative flex gap-2.5 transition-all ${
                      notif.isRead 
                        ? 'bg-neutral-50/50 dark:bg-neutral-950/20 border-neutral-155 dark:border-neutral-900/40 text-neutral-500' 
                        : notif.type === 'critical'
                        ? 'bg-red-50/40 dark:bg-red-950/10 border-red-200/50 dark:border-red-900/30 text-neutral-800 dark:text-neutral-200'
                        : 'bg-amber-50/40 dark:bg-amber-950/10 border-amber-200/50 dark:border-amber-900/30 text-neutral-800 dark:text-neutral-200'
                    }`}
                  >
                    {!notif.isRead && (
                      <span className="w-1.5 h-1.5 bg-red-655 rounded-full shrink-0 mt-1.5 animate-pulse" />
                    )}
                    <div className="flex-grow space-y-1 pr-4">
                      <p className="font-sans font-black leading-tight uppercase tracking-wider text-[9.5px]">
                        {notif.title}
                      </p>
                      <p className="text-[10.5px] font-sans leading-relaxed text-neutral-650 dark:text-neutral-355">{notif.message}</p>
                      <p className="text-[8px] font-mono text-neutral-400">
                        {notif.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, isRead: true } : n));
                      }}
                      className="absolute top-2.5 right-2 text-neutral-400 hover:text-neutral-600 cursor-pointer p-0.5"
                      title="Mark as Read"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

                {notifications.length === 0 && (
                  <div className="text-center py-8 text-neutral-400 dark:text-neutral-550 font-mono text-[10px]">
                    No kitchen alerts at this stage. Enjoy service!
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {chefActiveSubTab === 'pipeline' && (
        <div className="space-y-6 animate-[fadeIn_0.4s_ease-out]">

          {/* DAILY FOOD EXPENDITURE ALERT BANNER */}
          {totalCost >= budgetLimit * 0.9 && !alertDismissed && (
            <div className={`p-5 rounded-[20px] border flex items-start gap-4 shadow-sm relative animate-[fadeIn_0.3s_ease-out] z-10 ${
              totalCost > budgetLimit
                ? 'bg-red-50/70 dark:bg-red-950/15 border-red-200/60 dark:border-red-900/30 text-red-900 dark:text-red-400'
                : 'bg-amber-50/70 dark:bg-amber-950/15 border-amber-200/60 dark:border-amber-900/30 text-amber-900 dark:text-amber-400'
            }`} id="chef-budget-dashboard-alert">
              <div className={`p-2.5 rounded-xl shrink-0 ${
                totalCost > budgetLimit
                  ? 'bg-red-100 dark:bg-red-900/40 text-red-650 dark:text-red-400'
                  : 'bg-amber-100 dark:bg-amber-900/40 text-amber-655 dark:text-amber-400'
              }`}>
                <AlertTriangle className="w-5 h-5 animate-pulse" />
              </div>
              <div className="flex-1 space-y-1.5 pr-6">
                <h4 className="text-[10px] font-mono uppercase tracking-widest font-black">
                  {totalCost > budgetLimit ? '🚨 CRITICAL: Budget Limit Exceeded' : '⚠️ WARNING: Budget Limit Approaching'}
                </h4>
                <p className="text-xs leading-relaxed opacity-95">
                  Daily food expenditure has reached <strong className="font-extrabold font-mono text-neutral-900 dark:text-white">${totalCost.toFixed(2)}</strong>, which represents <strong className="font-extrabold font-mono text-neutral-900 dark:text-white">{((totalCost / budgetLimit) * 100).toFixed(0)}%</strong> of the set budget limit (<strong className="font-extrabold font-mono text-neutral-900 dark:text-white">${budgetLimit}</strong>). Take corrective actions below.
                </p>
                <div className="flex items-center gap-3 pt-1 text-[10px] font-mono">
                  <button
                    type="button"
                    onClick={() => setChefActiveSubTab('chat')}
                    className="font-bold uppercase tracking-wider text-red-655 dark:text-red-400 underline hover:no-underline cursor-pointer"
                  >
                    Dispatch Report & Chat
                  </button>
                  <span className="text-neutral-300 dark:text-neutral-700">•</span>
                  <button
                    type="button"
                    onClick={() => {
                      const containerCard = document.getElementById('chef-budget-controller-card');
                      if (containerCard) {
                        containerCard.scrollIntoView({ behavior: 'smooth' });
                        containerCard.classList.add('ring-2', 'ring-red-500', 'ring-offset-2', 'dark:ring-offset-[#121212]');
                        setTimeout(() => {
                          containerCard.classList.remove('ring-2', 'ring-red-500', 'ring-offset-2', 'dark:ring-offset-[#121212]');
                        }, 3000);
                      }
                    }}
                    className="font-bold uppercase tracking-wider text-red-655 dark:text-red-455 underline hover:no-underline cursor-pointer"
                  >
                    Adjust Budget Limit
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAlertDismissed(true)}
                className="p-1.5 text-neutral-400 hover:text-neutral-650 dark:hover:text-neutral-200 transition-colors cursor-pointer absolute top-4 right-4"
                aria-label="Dismiss Alert"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
          
          {/* SCORES CORE STATS */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Total Coming */}
            <div className="bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 shadow-sm rounded-xl p-5 flex items-center justify-between transition-all hover:scale-[1.01]">
              <div>
                <p className="text-[9px] font-mono text-neutral-400 dark:text-neutral-505 uppercase tracking-widest leading-none">EXPECTED PLAYERS</p>
                <p className="text-3xl font-black text-neutral-900 dark:text-white mt-2 font-sans italic leading-none">{uniquePlayersCount}</p>
              </div>
              <div className="p-3 bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-500 rounded-xl">
                <Users className="w-5 h-5" />
              </div>
            </div>

            {/* Total Meals */}
            <div className="bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 shadow-sm rounded-xl p-5 flex items-center justify-between transition-all hover:scale-[1.01]">
              <div>
                <p className="text-[9px] font-mono text-neutral-400 dark:text-neutral-505 uppercase tracking-widest leading-none">MEALS ORDERED</p>
                <p className="text-3xl font-black text-neutral-900 dark:text-white mt-2 font-sans italic leading-none">{totalOrdersCount}</p>
              </div>
              <div className="p-3 bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-500 rounded-xl">
                <ChefHat className="w-5 h-5" />
              </div>
            </div>

            {/* Live Active Preparations */}
            <div className="bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 shadow-sm rounded-xl p-5 flex items-center justify-between transition-all hover:scale-[1.01]">
              <div>
                <p className="text-[9px] font-mono text-neutral-400 dark:text-neutral-505 uppercase tracking-widest leading-none">PREPARING / PENDING</p>
                <p className="text-3xl font-black text-red-600 dark:text-red-500 mt-2 font-sans italic leading-none">
                  {preparingOrders.length} <span className="text-sm font-mono text-neutral-405 font-bold not-italic">/{pendingOrders.length}</span>
                </p>
              </div>
              <div className="p-3 bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-500 rounded-xl relative">
                <Loader2 className="w-5 h-5 animate-spin text-red-600 dark:text-red-500" />
              </div>
            </div>

            {/* Total Served meals */}
            <div className="bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 shadow-sm rounded-xl p-5 flex items-center justify-between transition-all hover:scale-[1.01]">
              <div>
                <p className="text-[9px] font-mono text-neutral-400 dark:text-neutral-505 uppercase tracking-widest leading-none">SERVED COMPLETED</p>
                <p className="text-3xl font-black text-green-500 mt-2 font-sans italic leading-none">{servedOrders.length}</p>
              </div>
              <div className="p-3 bg-green-100 dark:bg-[#14291D] text-green-500 rounded-xl">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* BUDGET SLIDER & ANALYSIS */}
          <div id="chef-budget-controller-card" className="bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 rounded-[20px] p-6 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6 items-center transition-all duration-500">
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center gap-2 pb-1">
                <Calculator className="w-5 h-5 text-red-600 animate-pulse" />
                <h3 className="font-sans font-black text-xs tracking-wider uppercase text-neutral-950 dark:text-white italic">BUDGET CONTROLLER</h3>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-[10px] font-mono text-neutral-500 dark:text-neutral-400 uppercase font-bold">
                  <span>LIMIT CAP:</span>
                  <span className="text-red-600 text-sm font-black">KSh {budgetLimit}</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="1000"
                  step="25"
                  value={budgetLimit}
                  onChange={(e) => setBudgetLimit(Number(e.target.value))}
                  className="w-full bg-neutral-200 dark:bg-[#0A0A0A] h-2 rounded-lg appearance-none cursor-pointer accent-red-600 border border-transparent dark:border-white/5"
                />
                <span className="block text-[9.5px] font-mono text-neutral-400">Drag to alter authorized session expenditure cap</span>
              </div>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4 border-l-0 lg:border-l border-neutral-200 dark:border-white/5 lg:pl-6">
              {/* Predicted Expense */}
              <div className="bg-neutral-50 dark:bg-[#080808] p-4 rounded-xl border border-neutral-100 dark:border-white/5">
                <p className="text-[9px] font-mono text-neutral-400 uppercase">PROJECTED SPLIT</p>
                <p className={`text-2xl font-mono font-black mt-1 ${isOverBudget ? 'text-red-500' : 'text-neutral-900 dark:text-neutral-100'}`}>
                  KSh {totalCost.toFixed(2)}
                </p>
                <div className="flex items-center gap-1.5 mt-1 text-[9.5px] font-mono">
                  {isOverBudget ? (
                    <span className="text-red-500 flex items-center gap-1 font-bold animate-pulse">
                      <AlertTriangle className="w-3.5 h-3.5" /> OVER BY KSh {(totalCost - budgetLimit).toFixed(2)}
                    </span>
                  ) : (
                    <span className="text-green-500 flex items-center gap-0.5 font-bold">
                      <TrendingDown className="w-3.5 h-3.5" /> UNDER LIMIT
                    </span>
                  )}
                </div>
              </div>

              {/* Actual spent */}
              <div className="bg-neutral-50 dark:bg-[#080808] p-4 rounded-xl border border-neutral-100 dark:border-white/5">
                <p className="text-[9px] font-mono text-neutral-400 uppercase">ACTIVE ENGAGEMENT</p>
                <p className="text-2xl font-mono font-black text-neutral-900 dark:text-neutral-100 mt-1">
                  KSh {actualSpent.toFixed(2)}
                </p>
                <span className="block text-[9px] font-mono text-neutral-500 mt-1 uppercase">Spent / preparing passes</span>
              </div>

              {/* Cost per Athlete */}
              <div className="bg-neutral-50 dark:bg-[#080808] p-4 rounded-xl border border-neutral-100 dark:border-white/5">
                <p className="text-[9px] font-mono text-neutral-400 uppercase">AVG / INDIVIDUAL</p>
                <p className="text-2xl font-mono font-black text-red-500 mt-1">
                  KSh {averageCostPerPlayer.toFixed(2)}
                </p>
                <span className="block text-[9px] font-mono text-neutral-500 mt-1 uppercase">Athlete nutritional index</span>
              </div>
            </div>
          </div>
          
          {/* MAIN KITCHEN PIPELINE */}
          <div className="bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 rounded-[20px] p-6 shadow-sm space-y-5">
            
            {/* Pipeline controllers with View Toggle */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-3 border-b border-neutral-200 dark:border-white/5">
              <div>
                <h3 className="font-sans font-black text-xs tracking-wider uppercase text-neutral-900 dark:text-white flex items-center gap-2 italic">
                  ACTIVE KITCHEN TICKET PIPELINE <span className="text-[9px] font-mono text-neutral-400 not-italic">// STREAM PRO</span>
                </h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">Monitor incoming digital cards, manage delivery stamps, and plan quantities.</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* VIEW MODE TOGGLE - Cards vs List */}
                <div className="bg-neutral-100 dark:bg-[#080808] p-1 rounded-xl border border-neutral-200 dark:border-white/5 text-[10px] font-mono font-bold flex gap-1">
                  <button
                    onClick={() => setViewMode('cards')}
                    className={`px-3 py-1.5 rounded-lg transition-all duration-200 uppercase tracking-wider cursor-pointer flex items-center gap-1.5 ${
                      viewMode === 'cards' 
                        ? 'bg-red-600 text-white shadow-sm' 
                        : 'text-neutral-500 hover:bg-neutral-200 dark:hover:bg-neutral-800'
                    }`}
                  >
                    <Grid3x3 className="w-3.5 h-3.5" />
                    Cards
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`px-3 py-1.5 rounded-lg transition-all duration-200 uppercase tracking-wider cursor-pointer flex items-center gap-1.5 ${
                      viewMode === 'list' 
                        ? 'bg-red-600 text-white shadow-sm' 
                        : 'text-neutral-500 hover:bg-neutral-200 dark:hover:bg-neutral-800'
                    }`}
                  >
                    <List className="w-3.5 h-3.5" />
                    List
                  </button>
                </div>

                {/* Clear All Reset button */}
                <button
                  onClick={onClearAllOrders}
                  className="px-4 py-1.5 bg-neutral-100 dark:bg-[#0C0C0C] border border-neutral-200 dark:border-white/5 text-neutral-500 hover:text-red-500 dark:text-neutral-400 dark:hover:text-red-500 rounded-xl text-xs font-mono font-bold transition-all uppercase cursor-pointer"
                >
                  Reset Session
                </button>
              </div>
            </div>

            {/* Filters bar */}
            <div className="flex flex-col sm:flex-row gap-3 bg-neutral-50 dark:bg-[#080808] p-3 rounded-xl border border-neutral-100 dark:border-white/5">
              <div className="flex items-center gap-2.5 flex-grow">
                <span className="text-[10px] font-mono uppercase tracking-widest font-bold text-neutral-400 select-none">FILTER:</span>
                <div className="flex gap-1.5 flex-wrap">
                  {['all', 'pending', 'preparing', 'served'].map((st) => (
                    <button
                      key={st}
                      onClick={() => setFilterStatus(st)}
                      className={`px-3 py-1 text-[10px] rounded-lg border font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
                        filterStatus === st
                          ? 'bg-red-600 text-white border-red-650 shadow-sm'
                          : 'bg-white dark:bg-[#121212]/60 text-neutral-600 dark:text-neutral-400 border-neutral-200 dark:border-white/5 hover:bg-neutral-100 dark:hover:bg-[#1A1A1A]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-neutral-200 dark:border-white/5">
                <span className="text-[10px] font-mono uppercase tracking-widest font-bold text-neutral-400 select-none">MEAL TIME:</span>
                <select
                  value={filterMealTime}
                  onChange={(e) => setFilterMealTime(e.target.value)}
                  className="bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 text-xs font-mono py-1 px-3 rounded-xl focus:outline-none text-neutral-900 dark:text-white cursor-pointer"
                >
                  <option value="all">ALL TIMES</option>
                  <option value="breakfast">BREAKFAST</option>
                  <option value="lunch">LUNCH</option>
                  <option value="dinner">DINNER</option>
                </select>
              </div>
            </div>

            {/* ORDERS RENDER CONTAINER - Conditional based on viewMode */}
            {filteredOrders.length === 0 ? (
              <div className="p-8 text-center rounded-xl bg-neutral-50 dark:bg-neutral-950/40 border border-neutral-200 dark:border-neutral-800">
                <p className="text-sm text-neutral-500 font-mono">No tickets matched with active criteria filter selection.</p>
              </div>
            ) : viewMode === 'cards' ? (
              /* DIGITAL MEAL CARDS GRID VIEW */
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 pt-1 max-h-[600px] overflow-y-auto pr-1">
                {filteredOrders.map((o) => {
                  const matchedPlayer = players.find(p => p.id === o.playerId);
                  return (
                    <div 
                      key={o.id} 
                      className="bg-neutral-50 dark:bg-neutral-950/40 border border-neutral-200 dark:border-neutral-800 rounded-xl p-5 flex flex-col justify-between space-y-4 shadow-md hover:shadow-lg hover:border-red-650 transition-all duration-200"
                      id={`chef-ticket-card-${o.id}`}
                    >
                      {/* Embedded dynamic bank meal pass */}
                      <div className="flex justify-center py-2 min-h-[280px]">
                        <DigitalMealCard
                          playerName={o.playerName}
                          jerseyNumber={o.jerseyNumber}
                          position={matchedPlayer?.position || 'Athlete'}
                          mealName={o.mealName}
                          mealTime={o.mealTime}
                          price={o.mealPrice}
                          status={o.status}
                          specialInstructions={o.specialInstructions}
                          orderId={o.id}
                          playerAllergyNotes={matchedPlayer?.playerAllergyNotes}
                        />
                      </div>

                      {/* Operations board controls */}
                      <div className="border-t border-neutral-200 dark:border-neutral-800 pt-4 flex flex-col space-y-3 text-left">
                        <p className="text-[10px] font-mono text-neutral-500 dark:text-neutral-400 uppercase tracking-wider font-bold">
                          Kitchen Actions:
                        </p>
                        <div className="grid grid-cols-4 gap-2">
                          <button
                            onClick={() => onUpdateOrderStatus(o.id, 'pending')}
                            className={`py-2 text-[11px] font-bold uppercase rounded-lg border transition-all cursor-pointer ${
                              o.status === 'pending'
                                ? 'bg-amber-500 text-white border-amber-600 shadow-sm'
                                : 'bg-neutral-100 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 text-amber-600 hover:bg-amber-500/10'
                            }`}
                          >
                            Pending
                          </button>
                          <button
                            onClick={() => onUpdateOrderStatus(o.id, 'preparing')}
                            className={`py-2 text-[11px] font-bold uppercase rounded-lg border transition-all cursor-pointer ${
                              o.status === 'preparing'
                                ? 'bg-red-600 text-white border-red-700 shadow-sm'
                                : 'bg-neutral-100 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 text-red-600 hover:bg-red-500/10'
                            }`}
                          >
                            Prep
                          </button>
                          <button
                            onClick={() => onUpdateOrderStatus(o.id, 'served')}
                            className={`py-2 text-[11px] font-bold uppercase rounded-lg border transition-all cursor-pointer ${
                              o.status === 'served'
                                ? 'bg-green-600 text-white border-green-700 shadow-sm'
                                : 'bg-neutral-100 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 text-green-600 hover:bg-green-500/10'
                            }`}
                          >
                            Served
                          </button>
                          {/* DELETE BUTTON */}
                          <button
                            onClick={() => handleDeleteOrder(o.id, o.playerName, o.mealName)}
                            className="py-2 text-[11px] font-bold uppercase rounded-lg border transition-all cursor-pointer bg-red-50 dark:bg-red-950/30 border-red-300 dark:border-red-800 text-red-600 hover:bg-red-100 dark:hover:bg-red-950/50 hover:border-red-500"
                          >
                            <Trash2 className="w-3.5 h-3.5 inline mr-1" />
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* LIST VIEW - Compact Table Format */
              <div className="overflow-x-auto text-left">
                <table className="w-full text-left font-mono border-collapse text-xs">
                  <thead>
                    <tr className="bg-neutral-50 dark:bg-neutral-950 border-b border-neutral-200 dark:border-neutral-800 text-[9px] font-bold tracking-widest text-neutral-400 uppercase">
                      <th className="px-4 py-3">ID</th>
                      <th className="px-4 py-3">Player</th>
                      <th className="px-4 py-3">Meal Slot</th>
                      <th className="px-4 py-3">Diet Request</th>
                      <th className="px-4 py-3">Price</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                    {filteredOrders.map((o) => {
                      const matchedPlayer = players.find(p => p.id === o.playerId);
                      return (
                        <tr key={o.id} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-950/30 transition-colors">
                          <td className="px-4 py-3.5 font-bold uppercase text-neutral-500">#{o.id.substring(0, 6)}</td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-neutral-900 dark:text-neutral-550 font-sans font-bold">
                            {o.playerName} <span className="text-red-650 font-mono text-[9px]">#{o.jerseyNumber}</span>
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-accent text-[9px] bg-red-100 dark:bg-red-950/40 text-red-650">
                              {o.mealTime}
                            </span>
                            <p className="font-sans text-xs mt-1 text-neutral-800 dark:text-neutral-100">{o.mealName}</p>
                          </td>
                          <td className="px-4 py-3.5 text-neutral-600 dark:text-neutral-400 break-words max-w-[200px] font-sans text-[11px] select-text">
                            {matchedPlayer?.playerAllergyNotes && (
                              <div className="mb-1 text-amber-600 dark:text-amber-400 font-mono text-[9px] font-bold flex items-center gap-1 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/25">
                                <AlertTriangle className="w-3 h-3 text-amber-500 shrink-0" />
                                <span>ALLERGY: {matchedPlayer.playerAllergyNotes}</span>
                              </div>
                            )}
                            <div className="italic text-xs font-sans text-neutral-500 dark:text-neutral-400">
                              {o.specialInstructions ? `Order: ${o.specialInstructions}` : (matchedPlayer?.playerAllergyNotes ? '' : 'No custom changes')}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-red-650 font-bold">KSh {o.mealPrice.toFixed(2)}</td>
                          <td className="px-4 py-3.5">
                            <span className={`inline-flex px-2 py-1 rounded text-[9px] uppercase font-bold ${
                              o.status === 'served' ? 'bg-green-100 text-green-700' : o.status === 'preparing' ? 'bg-red-100 text-red-650' : 'bg-amber-100 text-amber-600'
                            }`}>
                              {o.status}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-right whitespace-nowrap">
                            <div className="flex justify-end gap-2 select-none">
                              <button
                                onClick={() => onUpdateOrderStatus(o.id, 'preparing')}
                                disabled={o.status === 'preparing'}
                                className="px-3 py-1.5 bg-neutral-100 dark:bg-neutral-900 hover:bg-neutral-200 disabled:opacity-40 rounded-lg border dark:border-neutral-800 text-[10px] font-bold tracking-tight uppercase cursor-pointer"
                              >
                                Prep
                              </button>
                              <button
                                onClick={() => onUpdateOrderStatus(o.id, 'served')}
                                disabled={o.status === 'served'}
                                className="px-3 py-1.5 bg-green-100 dark:bg-green-950 text-green-700 hover:bg-green-200 disabled:opacity-40 rounded-lg border dark:border-neutral-800 text-[10px] font-bold tracking-tight uppercase cursor-pointer"
                              >
                                Serve
                              </button>
                              {/* DELETE BUTTON */}
                              <button
                                onClick={() => handleDeleteOrder(o.id, o.playerName, o.mealName)}
                                className="px-3 py-1.5 bg-red-100 dark:bg-red-950 text-red-600 hover:bg-red-200 dark:hover:bg-red-900/50 rounded-lg border dark:border-neutral-800 text-[10px] font-bold tracking-tight uppercase cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3 inline mr-1" />
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* STOCK CONTROL PANEL MENU AVAILABILITY */}
          <div className="bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 rounded-[20px] p-6 shadow-sm text-left relative font-sans" id="chef-menu-management-card">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-neutral-100 dark:border-white/5 pb-4">
              <div>
                <h3 className="font-sans font-black text-xs tracking-wider uppercase text-neutral-900 dark:text-white flex items-center gap-2 italic">
                  CHEF PANTRY DISH DESIGNER <span className="text-[9px] font-mono text-neutral-400 not-italic">// MENU BUILDER ENGINE</span>
                </h3>
                <p className="text-[11px] text-neutral-550 dark:text-neutral-405 mt-1 leading-relaxed">
                  Construct high-performance athletic recipes, toggle dynamic meal availability statuses (IN SERVICE or OUT OF ORDER), edit parameters, or delete expired cards.
                </p>
              </div>
              
              <button
                type="button"
                onClick={() => setIsAddingMeal(!isAddingMeal)}
                className="inline-flex items-center gap-1.5 px-4.5 py-2.5 bg-red-600 hover:bg-red-750 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-md select-none transition-all cursor-pointer hover:scale-[1.02]"
              >
                {isAddingMeal ? <X className="w-3.5 h-3.5 shrink-0" /> : <Plus className="w-4 h-4 shrink-0" />}
                {isAddingMeal ? 'Close Builder' : 'Create New Meal Card'}
              </button>
            </div>

            {/* COMPREHENSIVE ADD NEW MEAL FORM */}
            {isAddingMeal && (
              <form onSubmit={handleAddSubmit} className="mt-5 p-5 bg-neutral-50 dark:bg-[#070707]/90 border border-neutral-200 dark:border-white/5 rounded-2xl space-y-4 animate-[fadeIn_0.3s_ease-out]">
                <div className="flex items-center gap-2 pb-1.5 border-b border-neutral-100 dark:border-white/5">
                  <Sparkles className="w-4 h-4 text-red-650 text-red-600 animate-pulse shrink-0" />
                  <h4 className="text-[11px] font-mono font-bold text-neutral-700 dark:text-neutral-350 uppercase tracking-widest leading-none">// ATHLETIC DIET BUILD COMPILER</h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-[9px] font-mono font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-widest mb-1.5">Meal / Dish Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Grass-Fed Steak & Sweet Potato Puree"
                      value={newMealName}
                      onChange={(e) => setNewMealName(e.target.value)}
                      className="w-full bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 rounded-xl py-2.5 px-3.5 text-xs text-neutral-900 dark:text-white focus:outline-none focus:border-red-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[9px] font-mono font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-widest mb-1.5">Service Category</label>
                    <select
                      value={newMealCategory}
                      onChange={(e) => setNewMealCategory(e.target.value as any)}
                      className="w-full bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 rounded-xl py-2.5 px-3.5 text-xs text-neutral-900 dark:text-white focus:outline-none"
                    >
                      <option value="breakfast">Breakfast</option>
                      <option value="lunch">Lunch</option>
                      <option value="dinner">Dinner</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="md:col-span-3">
                    <label className="block text-[9px] font-mono font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-widest mb-1.5">Food Items & Essential Ingredients</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 200g ribeye steak, mashed sweet potatoes with cinnamon, roasted brussels sprouts"
                      value={newMealDesc}
                      onChange={(e) => setNewMealDesc(e.target.value)}
                      className="w-full bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 rounded-xl py-2.5 px-3.5 text-xs text-neutral-900 dark:text-white focus:outline-none focus:border-red-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[9px] font-mono font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-widest mb-1.5">Price Base (KSh)</label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-[10px] text-neutral-400 font-bold">KSh</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0.50"
                        required
                        value={newMealPrice}
                        onChange={(e) => setNewMealPrice(e.target.value)}
                        className="w-full bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 rounded-xl py-2.5 pl-10 pr-3.5 text-xs text-neutral-900 dark:text-white focus:outline-none focus:border-red-600 font-mono font-bold text-right"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddingMeal(false)}
                    className="px-4 py-2 bg-neutral-200 dark:bg-neutral-900 text-neutral-700 dark:text-neutral-400 text-[10px] font-bold uppercase tracking-wider rounded-xl cursor-pointer hover:bg-neutral-300 dark:hover:bg-neutral-800 transition-colors"
                  >
                    Cancel Setup
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-red-600 text-white text-[10px] font-bold uppercase tracking-wider rounded-xl cursor-pointer hover:bg-red-700 transition-colors"
                  >
                    Add Option to Pantry Menu
                  </button>
                </div>
              </form>
            )}

            {/* CORE CARDS ARRAY */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
              {menuItems.map((item) => {
                const isEditing = editingItemId === item.id;
                
                const categoryColors: Record<string, string> = {
                  breakfast: 'bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200/40',
                  lunch: 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200/40',
                  dinner: 'bg-blue-100 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border-blue-200/40',
                };

                return (
                  <div 
                    key={item.id} 
                    className={`flex flex-col justify-between rounded-2xl border bg-white dark:bg-[#121212] overflow-hidden transition-all duration-300 relative shadow-xs hover:shadow-md group ${
                      item.isAvailable 
                        ? 'border-neutral-200 dark:border-white/5' 
                        : 'border-neutral-200 dark:border-white/5 opacity-60 bg-neutral-50/50 dark:bg-[#0E0E0E]'
                    }`}
                  >
                    <div className={`h-1.5 w-full ${item.isAvailable ? 'bg-red-600' : 'bg-neutral-400 dark:bg-neutral-850'}`} />

                    {isEditing ? (
                      <div className="p-5 space-y-4">
                        <div className="text-[10px] font-mono text-red-600 dark:text-red-500 font-bold uppercase tracking-widest leading-none">// EDIT MEAL DETAILS</div>
                        
                        <div>
                          <label className="block text-[8px] font-mono text-neutral-450 uppercase tracking-widest mb-1">Meal Title</label>
                          <input 
                            type="text" 
                            value={editMealName} 
                            onChange={(e) => setEditMealName(e.target.value)} 
                            className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-250 dark:border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-neutral-900 dark:text-white font-bold"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[8px] font-mono text-neutral-450 uppercase tracking-widest mb-1">Timing Slot</label>
                            <select 
                              value={editMealCategory} 
                              onChange={(e) => setEditMealCategory(e.target.value as any)} 
                              className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-250 dark:border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-neutral-900 dark:text-white"
                            >
                              <option value="breakfast">Breakfast</option>
                              <option value="lunch">Lunch</option>
                              <option value="dinner">Dinner</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[8px] font-mono text-neutral-450 uppercase tracking-widest mb-1">Price Base (KSh)</label>
                            <input 
                              type="number" 
                              step="0.01"
                              value={editMealPrice} 
                              onChange={(e) => setEditMealPrice(e.target.value)} 
                              className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-250 dark:border-white/10 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold text-neutral-900 dark:text-white text-right"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[8px] font-mono text-neutral-450 uppercase tracking-widest mb-1">Included Food Items</label>
                          <textarea 
                            rows={2}
                            value={editMealDesc} 
                            onChange={(e) => setEditMealDesc(e.target.value)} 
                            className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-250 dark:border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-neutral-900 dark:text-white leading-tight"
                          />
                        </div>

                        <div className="flex gap-2 justify-end pt-1">
                          <button 
                            type="button" 
                            onClick={cancelEdit} 
                            className="px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider rounded bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button 
                            type="button" 
                            onClick={() => handleEditSubmit(item.id)} 
                            className="px-3 py-1 text-[9px] font-bold uppercase tracking-wider rounded bg-red-600 hover:bg-red-700 text-white cursor-pointer"
                          >
                            Save Card
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2.5">
                            <span className={`px-2 py-0.5 rounded text-[8.5px] font-mono font-bold uppercase tracking-wider border shrink-0 ${categoryColors[item.category] || categoryColors.lunch}`}>
                              {item.category}
                            </span>
                            <p className="font-mono text-xs font-extrabold text-red-600 dark:text-red-500 bg-red-500/5 px-2 py-0.5 rounded-lg">
                              KSh {item.price.toFixed(2)}
                            </p>
                          </div>

                          <p className="font-sans font-black text-xs uppercase tracking-tight text-neutral-900 dark:text-white italic capitalize pt-1 leading-tight group-hover:text-red-650 transition-colors">
                            {item.name}
                          </p>

                          <p className="text-[11px] text-neutral-500 dark:text-neutral-400 leading-relaxed font-sans pt-1">
                            {item.description}
                          </p>
                        </div>

                        <div className="border-t border-neutral-100 dark:border-white/5 pt-3 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 font-mono text-[9px] font-extrabold select-none">
                            {item.isAvailable ? (
                              <span className="flex items-center gap-1 text-green-600">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> IN SERVICE
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 text-neutral-400 dark:text-neutral-500">
                                <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 dark:bg-neutral-600" /> OUT OF ORDER
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1 select-none">
                            <button
                              type="button"
                              onClick={() => onToggleMenuAvailability(item.id)}
                              className={`p-1 rounded-lg transition-all cursor-pointer ${item.isAvailable ? 'text-green-500 hover:text-red-600' : 'text-neutral-400 hover:text-green-600'}`}
                              title={item.isAvailable ? "Mark OUT OF ORDER" : "Mark IN SERVICE"}
                            >
                              {item.isAvailable ? (
                                <ToggleRight className="w-6 h-6 text-red-600 transition-transform hover:scale-105" />
                              ) : (
                                <ToggleLeft className="w-6 h-6 text-neutral-400 transition-transform hover:scale-105" />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => startEdit(item)}
                              className="p-1 rounded-lg text-neutral-400 dark:text-neutral-500 hover:text-red-600 transition-colors cursor-pointer"
                              title="Edit Meal Parameters"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm(`Permanently delete meal option for '${item.name}'?`)) {
                                  onDeleteMenuItem(item.id);
                                }
                              }}
                              className="p-1 rounded-lg text-neutral-400 dark:text-neutral-500 hover:text-red-600 transition-colors cursor-pointer"
                              title="Delete Food Option"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {menuItems.length === 0 && (
              <div className="p-12 text-center rounded-2xl bg-neutral-50 dark:bg-neutral-950/40 border border-neutral-200 dark:border-neutral-800 font-mono text-neutral-450 dark:text-neutral-500 text-xs mt-6 space-y-2">
                <Utensils className="w-8 h-8 mx-auto stroke-1" />
                <p>Pantry menu has zero meal passes. Click 'Create New Meal Card' above to launch custom meal options to your athletes!</p>
              </div>
            )}
          </div>
        </div>
      )}

      {chefActiveSubTab === 'history' && (
        <div className="space-y-6 animate-[fadeIn_0.4s_ease-out]" id="chef-work-history-view">
          {/* WORKDAY STATISTICS SUMMARY BAR */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 rounded-xl p-5 flex items-center justify-between">
              <div>
                <p className="text-[9px] font-mono text-neutral-400 uppercase tracking-widest leading-none">TOTAL LOGGED DAYS</p>
                <p className="text-3xl font-black text-neutral-900 dark:text-white mt-1.5 leading-none">{chefWorkLogs.length}</p>
              </div>
              <div className="p-3 bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-500 rounded-xl">
                <Calendar className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 rounded-xl p-5 flex items-center justify-between">
              <div>
                <p className="text-[9px] font-mono text-neutral-400 uppercase tracking-widest leading-none">CUMULATIVE HOURS</p>
                <p className="text-3xl font-black text-neutral-900 dark:text-white mt-1.5 leading-none">
                  {chefWorkLogs.reduce((acc, current) => acc + current.hoursWorked, 0)} Hrs
                </p>
              </div>
              <div className="p-3 bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-500 rounded-xl">
                <Clock className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 rounded-xl p-5 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest leading-none font-bold">EST. COMP_MEALS CUM.</p>
                <p className="text-3xl font-black text-neutral-900 dark:text-white mt-1.5 leading-none">
                  {chefWorkLogs.reduce((acc, current) => acc + (current.completedMealsCount || 0), 0)} Plates
                </p>
              </div>
              <div className="p-3 bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-500 rounded-xl">
                <Award className="w-5 h-5" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* WORKDAY LOG SUBMISSION FORM */}
            <div className="lg:col-span-1 bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 p-5 rounded-2xl shadow-sm h-fit">
              <div className="flex items-center gap-1.5 border-b border-neutral-100 dark:border-white/5 pb-4 mb-4">
                <Plus className="w-4 h-4 text-red-600" />
                <h3 className="font-sans font-black text-xs uppercase tracking-wider text-neutral-900 dark:text-white">Register Daily Shift</h3>
              </div>

              <form onSubmit={handleSaveWorkLogSubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-mono text-neutral-400 dark:text-neutral-500 uppercase tracking-wider mb-1 font-bold">Shift Date</label>
                  <input
                    type="date"
                    required
                    value={logDate}
                    onChange={(e) => setLogDate(e.target.value)}
                    className="w-full text-xs p-2.5 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-white/5 rounded-xl text-neutral-800 dark:text-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-mono text-neutral-400 dark:text-neutral-500 uppercase tracking-wider mb-1 font-bold">Hours Logged</label>
                    <input
                      type="number"
                      required
                      min="0.5"
                      max="24"
                      step="0.5"
                      value={logHours}
                      onChange={(e) => setLogHours(e.target.value)}
                      className="w-full text-xs p-2.5 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-white/5 rounded-xl text-neutral-800 dark:text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-neutral-400 dark:text-neutral-500 uppercase tracking-wider mb-1 font-bold">Shift Type</label>
                    <select
                      value={logShiftType}
                      onChange={(e) => setLogShiftType(e.target.value as any)}
                      className="w-full text-xs p-2.5 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-white/5 rounded-xl text-neutral-800 dark:text-white focus:outline-none"
                    >
                      <option value="Breakfast">Breakfast</option>
                      <option value="Lunch">Lunch</option>
                      <option value="Dinner">Dinner</option>
                      <option value="Full Day">Full Day</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-neutral-400 dark:text-neutral-500 uppercase tracking-wider mb-1 font-bold">Status Badge Award</label>
                  <select
                    value={logBadge}
                    onChange={(e) => setLogBadge(e.target.value as any)}
                    className="w-full text-xs p-2.5 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-white/5 rounded-xl text-neutral-800 dark:text-white focus:outline-none"
                  >
                    <option value="Premium Servings 🏅">Premium Servings 🏅</option>
                    <option value="All-Stars Fed 🌟">All-Stars Fed 🌟</option>
                    <option value="Budget Champion 🏆">Budget Champion 🏆</option>
                    <option value="Speedy Cook ⚡">Speedy Cook ⚡</option>
                    <option value="Clean Kitchen Star ✨">Clean Kitchen Star ✨</option>
                    <option value="Macro Aligned 🥩">Macro Aligned 🥩</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-neutral-400 dark:text-neutral-500 uppercase tracking-wider mb-1 font-bold">Day Work Notes</label>
                  <textarea
                    required
                    rows={3}
                    placeholder="E.g., prepped high protein lean meat, deep cleaned storage pantry, structured plates."
                    value={logNotes}
                    onChange={(e) => setLogNotes(e.target.value)}
                    className="w-full text-xs p-2.5 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-white/5 rounded-xl text-neutral-800 dark:text-white focus:outline-none placeholder:text-neutral-500 placeholder:text-[11px]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer"
                >
                  Confirm & Write Log
                </button>
              </form>
            </div>

            {/* TIMELINE LEDGER */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 p-5 rounded-2xl shadow-sm">
                <div className="flex items-center justify-between border-b border-neutral-100 dark:border-white/5 pb-4 mb-4">
                  <div className="flex items-center gap-1.5">
                    <History className="w-4 h-4 text-neutral-600" />
                    <h3 className="font-sans font-black text-xs uppercase tracking-wider text-neutral-900 dark:text-white">Daily Work Ledger Timeline</h3>
                  </div>
                  <span className="font-mono text-[9px] font-bold text-neutral-400 select-none">PERSISTENT ARCHIVE (with timestamps)</span>
                </div>

                <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
                  {chefWorkLogs.map((log) => (
                    <div 
                      key={log.id} 
                      className="border border-neutral-200/60 dark:border-white/5 p-4 rounded-xl flex flex-col md:flex-row md:items-start justify-between gap-4 transition-all hover:border-neutral-300 dark:hover:border-white/10"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="inline-block px-2 py-0.5 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-white/5 rounded text-[10px] font-mono font-black text-red-600 dark:text-red-500">
                            {log.date}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-850 border border-neutral-200 dark:border-neutral-800/60 text-[9px] font-mono font-black text-neutral-600 dark:text-neutral-350">
                            {log.shiftType}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-red-50 dark:bg-red-950/25 border border-red-200/50 dark:border-red-900/10 text-[9px] font-mono font-black text-red-600">
                            {log.badge}
                          </span>
                          {log.createdAt && (
                            <span className="px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/25 border border-blue-200/50 dark:border-blue-900/10 text-[9px] font-mono font-black text-blue-600">
                              🕒 {new Date(log.createdAt).toLocaleString()}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-neutral-700 dark:text-neutral-200 leading-relaxed font-sans">{log.notes}</p>
                      </div>

                      <div className="flex items-center gap-4 border-t md:border-t-0 border-neutral-100 dark:border-white/5 pt-3 md:pt-0">
                        <div className="text-center font-mono shrink-0">
                          <p className="text-[8px] text-neutral-400 font-bold uppercase">HOURS</p>
                          <p className="text-xs font-black text-neutral-800 dark:text-neutral-200 mt-1">{log.hoursWorked}h</p>
                        </div>
                        <div className="text-center font-mono shrink-0 border-l border-neutral-100 dark:border-white/5 pl-4">
                          <p className="text-[8px] text-neutral-400 font-bold uppercase">PLATES</p>
                          <p className="text-xs font-black text-neutral-800 dark:text-neutral-200 mt-1">{log.completedMealsCount || '—'}</p>
                        </div>
                        <div className="text-center font-mono shrink-0 border-l border-neutral-100 dark:border-white/5 pl-4">
                          <p className="text-[8px] text-neutral-400 font-bold uppercase">DAILY EXPENDS</p>
                          <p className="text-xs font-black text-red-600 dark:text-red-500 mt-1">
                            {log.totalCost ? `KSh ${log.totalCost.toFixed(0)}` : '—'}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}

                  {chefWorkLogs.length === 0 && (
                    <div className="p-8 text-center text-neutral-400 dark:text-neutral-500 font-mono text-xs space-y-2">
                      <p>No shifts registered in daily ledger database yet.</p>
                      <p className="text-[10px]">Utilize the registration console on the left to document work statistics.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {chefActiveSubTab === 'chat' && (
        <div className="space-y-6 animate-[fadeIn_0.4s_ease-out]" id="chef-crew-messaging-view">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* CHAT BOARD STREAM */}
            <div className="lg:col-span-2 bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 rounded-2xl shadow-sm flex flex-col h-[520px]">
              
              {/* Header */}
              <div className="px-5 py-4 border-b border-neutral-100 dark:border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse" />
                  <div>
                    <h3 className="font-sans font-black text-xs uppercase tracking-wider text-neutral-900 dark:text-white">Admin & Coach Hotline</h3>
                    <p className="text-[9px] font-mono text-neutral-400">SECURED GROUP CHANNEL</p>
                  </div>
                </div>
                <Users className="w-4 h-4 text-neutral-400" />
              </div>

              {/* Message Board */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {chatMessages.map((msg) => {
                  const isMe = msg.sender === 'chef';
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
                              msg.budgetData.status === 'over' ? 'bg-red-550 bg-red-600' : 'bg-green-600'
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
                                msg.budgetData.status === 'over' ? 'text-red-550 text-red-505 text-red-500' : 'text-green-500'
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
                            ? 'bg-red-650 bg-red-600 text-white rounded-br-none shadow-sm' 
                            : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-800 dark:text-neutral-100 rounded-bl-none border border-neutral-200/50 dark:border-white/5'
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
                  <div className="h-full flex flex-col items-center justify-center p-8 text-neutral-400 dark:text-neutral-500 font-mono text-xs space-y-1">
                    <p>No active thread dispatches.</p>
                    <p className="text-[10px]">Send a note below to touch base with coaches and staff.</p>
                  </div>
                )}
              </div>

              {/* Chat Send Footer */}
              <form onSubmit={handleSendChefChatMessage} className="p-4 border-t border-neutral-100 dark:border-white/5 flex gap-2 bg-neutral-50/50 dark:bg-neutral-950/20">
                {onDeleteAllChatMessages && (
                  <button
                    type="button"
                    onClick={handleDeleteChat}
                    className="px-4 bg-neutral-200 hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 rounded-xl flex items-center justify-center transition-colors cursor-pointer"
                    title="Delete all chat messages"
                  >
                    <Trash className="w-4 h-4 shrink-0" />
                  </button>
                )}
                
                <input
                  type="text"
                  placeholder="Type dispatch messages (or use budget couplers on right)..."
                  value={chatInputMessage}
                  onChange={(e) => setChatInputMessage(e.target.value)}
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

            {/* INSTANT BUDGET GENERATOR PANEL */}
            <div className="lg:col-span-1 space-y-4">
              <div className="bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 p-5 rounded-2xl shadow-sm space-y-4">
                <div className="flex items-center gap-1.5 border-b border-neutral-100 dark:border-white/5 pb-3">
                  <Calculator className="w-4 h-4 text-red-600" />
                  <h3 className="font-sans font-black text-xs uppercase tracking-wider text-neutral-900 dark:text-white">Budget Generator</h3>
                </div>

                <p className="text-[11px] text-neutral-450 leading-relaxed font-sans mt-1">
                  Choose a calendar date from which to compile total ingredient expenditures and dispatch a detailed report card of actual expenditures versus limit.
                </p>

                <div className="space-y-3 pt-2">
                  <div className="p-3 bg-neutral-50 dark:bg-neutral-900/65 border border-neutral-200/50 dark:border-white/5 rounded-xl flex items-center justify-between">
                    <div className="font-mono">
                      <p className="text-[8px] text-neutral-400 font-bold uppercase">ACTIVE CAP LIMIT</p>
                      <p className="text-sm font-black text-neutral-800 dark:text-white mt-0.5">KSh {budgetLimit}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSendBudgetReportInChat(new Date().toISOString().split('T')[0])}
                      className="px-3 py-2 bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-200 text-[9.5px] font-black uppercase tracking-wider rounded-lg transition-all cursor-pointer"
                    >
                      Report Today
                    </button>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[8.5px] font-mono font-bold text-neutral-440 uppercase tracking-widest">// ALIGNED DISPATCH DATES</p>
                    
                    {Array.from(new Set(activeOrders.map(o => o.orderDate))).slice(0, 4).map((oDate) => {
                      const dateStr = oDate as string;
                      const dayOrders = activeOrders.filter(o => o.orderDate === dateStr);
                      const daySum = dayOrders.reduce((acc, current) => acc + current.mealPrice, 0);
                      const isExcess = daySum > budgetLimit;

                      return (
                        <div 
                          key={dateStr} 
                          className="p-2.5 bg-neutral-50/50 dark:bg-neutral-900/10 border border-neutral-200/50 dark:border-white/5 rounded-xl flex items-center justify-between text-xs"
                        >
                          <div className="font-mono">
                            <p className="font-bold text-neutral-700 dark:text-neutral-300">{dateStr}</p>
                            <p className={`text-[9.5px] font-extrabold ${isExcess ? 'text-red-500' : 'text-green-500'}`}>
                              Spent: KSh {daySum.toFixed(2)} ({dayOrders.length} orders)
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleSendBudgetReportInChat(dateStr)}
                            className="px-2.5 py-1.5 bg-red-650 bg-red-600 hover:bg-red-750 text-white text-[9.5px] font-black uppercase tracking-wider rounded transition-all cursor-pointer"
                          >
                            Send Report
                          </button>
                        </div>
                      );
                    })}

                    {activeOrders.length === 0 && (
                      <p className="text-[10px] font-mono text-neutral-400 italic text-center py-2">No active meal plans found to compile.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};