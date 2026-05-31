/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Player, MenuItem, Order, ChatMessage, ChefWorkLog } from './types';

export const INITIAL_PLAYERS: Player[] = [
  { id: 'p1', name: 'Marcus Rashford', jerseyNumber: 10, position: 'Forward', isActive: true, avatarColor: '#ef4444' },
  { id: 'p2', name: 'Bukayo Saka', jerseyNumber: 7, position: 'Wing-Forward', isActive: true, avatarColor: '#dc2626' },
  { id: 'p3', name: 'Declan Rice', jerseyNumber: 41, position: 'Midfielder', isActive: true, avatarColor: '#991b1b' },
  { id: 'p4', name: 'Virgil van Dijk', jerseyNumber: 4, position: 'Defender', isActive: true, avatarColor: '#b91c1c' },
  { id: 'p5', name: 'Alisson Becker', jerseyNumber: 1, position: 'Goalkeeper', isActive: true, avatarColor: '#f87171' },
  { id: 'p6', name: 'Martin Ødegaard', jerseyNumber: 8, position: 'Midfielder', isActive: false, avatarColor: '#7f1d1d' },
];

export const INITIAL_MENU_ITEMS: MenuItem[] = [
  {
    id: 'm1',
    name: 'High-Protein Oatmeal with Berries',
    description: 'Organic rolled oats cook in almond milk, loaded with whey protein, chia seeds, fresh blueberries, and raw honey.',
    price: 9.50,
    category: 'breakfast',
    isAvailable: true
  },
  {
    id: 'm2',
    name: 'Loaded Avocado & Poached Egg Toast',
    description: 'Sourdough toast topped with crushed avocado, chili flakes, two poached egg whites, micro-greens, and micro-minerals.',
    price: 12.00,
    category: 'breakfast',
    isAvailable: true
  },
  {
    id: 'm3',
    name: 'Grilled Salmon with Quinoa & Asparagus',
    description: 'Wild-caught salmon fillet seasoned with lemon herb, served alongside fluffy red quinoa and steamed asparagus spears.',
    price: 18.50,
    category: 'lunch',
    isAvailable: true
  },
  {
    id: 'm4',
    name: 'Lean Teriyaki Beef & Broccoli Bow',
    description: 'Lean tenderloin strips sautéed with broccoli florets in a low-sodium teriyaki ginger sauce over brown basmati rice.',
    price: 16.00,
    category: 'lunch',
    isAvailable: true
  },
  {
    id: 'm5',
    name: 'Smoked Turkey & Hummus Performance Wrap',
    description: 'High-fiber spinach tortilla with sliced lean turkey breast, house garlic hummus, spinach, and shredded carrots.',
    price: 11.50,
    category: 'lunch',
    isAvailable: true
  },
  {
    id: 'm6',
    name: 'Ribeye Steak with Sweet Potato Mash',
    description: 'Succulent 8oz lean grass-fed grass-finished ribeye, sweet potato purée with a dash of cinnamon, roasted brussels sprouts.',
    price: 24.00,
    category: 'dinner',
    isAvailable: true
  },
  {
    id: 'm7',
    name: 'Mediterranean Grilled Chicken Tabbouleh',
    description: 'Marinated herbs breast, bulgur wheat salad with diced cucumbers, tomatoes, parsley, extra virgin olive oil, and feta.',
    price: 15.00,
    category: 'dinner',
    isAvailable: true
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord1',
    playerId: 'p1',
    playerName: 'Marcus Rashford',
    jerseyNumber: 10,
    mealId: 'm3',
    mealName: 'Grilled Salmon with Quinoa & Asparagus',
    mealPrice: 18.50,
    orderDate: '2026-05-28',
    mealTime: 'lunch',
    status: 'served',
    specialInstructions: 'Extra lemon slices and double asparagus portion.'
  },
  {
    id: 'ord2',
    playerId: 'p2',
    playerName: 'Bukayo Saka',
    jerseyNumber: 7,
    mealId: 'm6',
    mealName: 'Ribeye Steak with Sweet Potato Mash',
    mealPrice: 24.00,
    orderDate: '2026-05-28',
    mealTime: 'dinner',
    status: 'preparing',
    specialInstructions: 'Medium-rare steak, please!'
  },
  {
    id: 'ord3',
    playerId: 'p3',
    playerName: 'Declan Rice',
    jerseyNumber: 41,
    mealId: 'm1',
    mealName: 'High-Protein Oatmeal with Berries',
    mealPrice: 9.50,
    orderDate: '2026-05-28',
    mealTime: 'breakfast',
    status: 'pending',
    specialInstructions: 'Ensure almond milk is unsweetened.'
  }
];

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    sender: 'coach',
    senderName: 'Coach Bobby',
    text: 'Hey Team! Let’s make sure we track our daily meal budget. Our current cap is KSh 300.',
    timestamp: '2026-05-28T09:00:00.000Z',
    type: 'general'
  },
  {
    id: 'msg-2',
    sender: 'chef',
    senderName: 'Chef de Cuisine',
    text: 'Acknowledged, Coach. I’ve just generated and logged a budget report for yesterday’s menu. Check it out!',
    timestamp: '2026-05-28T10:15:00.000Z',
    type: 'general'
  },
  {
    id: 'msg-3',
    sender: 'chef',
    senderName: 'Chef de Cuisine',
    text: 'Automated Budget Report for May 28th:',
    timestamp: '2026-05-28T10:16:00.000Z',
    type: 'budget',
    budgetData: {
      date: '2026-05-28',
      totalBudgetLimit: 300,
      actualCost: 198.50,
      mealsCount: 12,
      status: 'under'
    }
  }
];

export const INITIAL_CHEF_LOGS: ChefWorkLog[] = [
  {
    id: 'log-1',
    date: '2026-05-28',
    hoursWorked: 8.5,
    shiftType: 'Full Day',
    completedMealsCount: 12,
    totalCost: 198.50,
    notes: 'Prepared signature High-Protein Oatmeal for breakfast. Served 12 athletes rich nutritional lunch including Grilled Salmon and Turkey wraps. Cleaned counters and prepped tomorrow ingredients.',
    badge: 'Nutritional MasterClass 🎓'
  },
  {
    id: 'log-2',
    date: '2026-05-27',
    hoursWorked: 4,
    shiftType: 'Lunch',
    completedMealsCount: 8,
    totalCost: 112.00,
    notes: 'Saka and Rice loved the Salmon. Budget was tightly controlled. Spoke with Coach on future calorie specifications.',
    badge: 'Budget Champion 💡'
  }
];

