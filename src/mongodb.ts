/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Player, MenuItem, Order, OrderStatus, ChatMessage, ChefWorkLog } from './types';

export const isLiveMode = true; // MongoDB Backend integration is fully active

// Poll Helper for Real-time Simulator over REST API
function pollData<T>(
  url: string, 
  callback: (data: T[]) => void, 
  intervalMs = 2000, 
  sortFn?: (a: T, b: T) => number
) {
  let lastDataString = '';

  const check = () => {
    fetch(url)
      .then(r => {
        if (!r.ok) throw new Error(`HTTP Error: ${r.status}`);
        return r.json();
      })
      .then((data: T[]) => {
        if (sortFn) {
          data.sort(sortFn);
        }
        const dataStr = JSON.stringify(data);
        if (dataStr !== lastDataString) {
          lastDataString = dataStr;
          callback(data);
        }
      })
      .catch(err => console.warn(`Polling error for ${url}:`, err));
  };

  check();
  const timer = setInterval(check, intervalMs);
  return () => clearInterval(timer);
}

// Subscriptions
export function subscribePlayers(callback: (players: Player[]) => void) {
  return pollData<Player>('/api/players', callback, 2000, (a, b) => a.name.localeCompare(b.name));
}

export function subscribeMenuItems(callback: (menuItems: MenuItem[]) => void) {
  return pollData<MenuItem>('/api/menuItems', callback, 2000);
}

export function subscribeOrders(callback: (orders: Order[]) => void) {
  return pollData<Order>('/api/orders', callback, 2000, (a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime());
}

export function subscribeChatMessages(callback: (messages: ChatMessage[]) => void) {
  return pollData<ChatMessage>(
    '/api/chat-messages', 
    callback, 
    2000, 
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );
}

export function subscribeChefWorkLogs(callback: (logs: ChefWorkLog[]) => void) {
  return pollData<ChefWorkLog>(
    '/api/chef-work-logs', 
    callback, 
    2000, 
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

// Writers & Mutators
export async function addOrSetPlayer(player: Player) {
  try {
    const res = await fetch('/api/players', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(player)
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
  } catch (err) {
    console.error('Error adding player:', err);
  }
}

export async function updatePlayerFields(id: string, partial: Partial<Player>) {
  try {
    const res = await fetch(`/api/players/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(partial)
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
  } catch (err) {
    console.error('Error updating player fields:', err);
  }
}

export async function deletePlayerProfile(id: string) {
  try {
    const res = await fetch(`/api/players/${id}`, {
      method: 'DELETE'
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
  } catch (err) {
    console.error('Error deleting player profile:', err);
  }
}

export async function addOrSetMenuItem(menuItem: MenuItem) {
  try {
    const res = await fetch('/api/menuItems', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(menuItem)
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
  } catch (err) {
    console.error('Error adding menu item:', err);
  }
}

export async function updateMenuItemFields(id: string, partial: Partial<MenuItem>) {
  try {
    const res = await fetch(`/api/menuItems/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(partial)
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
  } catch (err) {
    console.error('Error updating menu item fields:', err);
  }
}

export async function deleteMenuItemProfile(id: string) {
  try {
    const res = await fetch(`/api/menuItems/${id}`, {
      method: 'DELETE'
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
  } catch (err) {
    console.error('Error deleting menu item profile:', err);
  }
}

export async function addOrderProfile(order: Order) {
  try {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order)
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
  } catch (err) {
    console.error('Error adding order profile:', err);
  }
}

export async function updateOrderStatusField(orderId: string, status: OrderStatus) {
  try {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
  } catch (err) {
    console.error('Error updating order status field:', err);
  }
}

// NEW: Delete order by ID
export async function deleteOrderById(orderId: string) {
  try {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: 'DELETE'
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
    return true;
  } catch (err) {
    console.error('Error deleting order:', err);
    throw err;
  }
}

export async function clearAllOrdersDatabase() {
  try {
    const res = await fetch('/api/orders/clear', {
      method: 'POST'
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
  } catch (err) {
    console.error('Error clearing orders database:', err);
  }
}

export async function seedDatabaseIfEmpty() {
  try {
    const res = await fetch('/api/seed', {
      method: 'POST'
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
  } catch (err) {
    console.error('Error seeding database:', err);
  }
}

export async function addChatMessage(message: ChatMessage) {
  try {
    const res = await fetch('/api/chat-messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(message)
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
  } catch (err) {
    console.error('Error adding chat message:', err);
  }
}

// NEW: Delete all chat messages
export async function deleteAllChatMessages() {
  try {
    const res = await fetch('/api/chat-messages/clear', {
      method: 'POST'
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
    return true;
  } catch (err) {
    console.error('Error deleting all chat messages:', err);
    throw err;
  }
}

export async function addChefWorkLog(log: ChefWorkLog) {
  try {
    const res = await fetch('/api/chef-work-logs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(log)
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
  } catch (err) {
    console.error('Error adding chef work log:', err);
  }
}