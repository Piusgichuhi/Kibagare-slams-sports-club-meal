/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Player {
  id: string;
  name: string;
  jerseyNumber: number;
  position: string;
  isActive: boolean;
  avatarColor: string;
  sportCategory?: string; // e.g. football, basketball, athletics
  dietCategory?: string;  // e.g. Bulking, Shredding, Endurance, High-Protein
  email?: string;
  phoneNumber?: string;
  password?: string;
  playerAllergyNotes?: string; // stored athlete-specific allergy or special instructions
  isApproved?: boolean; // Secure admin/coach approval system toggle
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: 'breakfast' | 'lunch' | 'dinner';
  isAvailable: boolean;
}

export type OrderStatus = 'pending' | 'preparing' | 'served';

export interface Order {
  id: string;
  playerId: string;
  playerName: string;
  jerseyNumber: number;
  mealId: string;
  mealName: string;
  mealPrice: number;
  orderDate: string;
  mealTime: 'breakfast' | 'lunch' | 'dinner';
  status: OrderStatus;
  specialInstructions?: string;
}

export interface BudgetReport {
  date: string;
  expectedPlayers: number;
  totalBudgetLimit: number;
  actualCost: number;
  mealsOrderedCount: number;
}

export interface ChatMessage {
  id: string;
  sender: 'chef' | 'coach' | 'admin' | 'anonymous';
  senderName: string;
  text: string;
  timestamp: string; // ISO Timestamp e.g. 2026-05-29T08:14:00.000Z
  type: 'general' | 'budget';
  budgetData?: {
    date: string;
    totalBudgetLimit: number;
    actualCost: number;
    mealsCount: number;
    status: 'over' | 'under' | 'safe';
  };
}

export interface ChefWorkLog {
  id: string;
  date: string; // YYYY-MM-DD
  hoursWorked: number;
  shiftType: 'Breakfast' | 'Lunch' | 'Dinner' | 'Full Day';
  completedMealsCount: number;
  totalCost: number;
  notes: string;
  badge: 'Premium Servings 🏅' | 'All Stars Fed 🌟' | 'Budget Champion 💡' | 'Nutritional MasterClass 🎓' | 'Standard Shift 🎯';
}

