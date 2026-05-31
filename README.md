<div align="center">
  <img width="1200" height="400" alt="Kibagare Slams SC Banner" src="https://raw.githubusercontent.com/yourusername/kibagare-slams-sc/main/banner.png" />
</div>

# 🍽️ Kibagare Slams SC - Team Management System

<div align="center">

[![React](https://img.shields.io/badge/React-18.2.0-61dafb?style=flat&logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0.0-3178c6?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.3.0-38bdf8?style=flat&logo=tailwind-css)](https://tailwindcss.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-6.0-47a248?style=flat&logo=mongodb)](https://www.mongodb.com/)
[![License](https://img.shields.io/badge/License-Apache%202.0-red.svg)](LICENSE)

</div>

A comprehensive team management platform for Kibagare Slams Sports Club, featuring role-based dashboards for coaches, players, and kitchen staff.

## ✨ Features

### 👨‍🏫 Coach Panel
- **Roster Management** - Full CRUD operations for player profiles
- **Credential Vault** - Secure player login management
- **Performance Tracking** - Monitor athlete statistics and meal consumption
- **Pending Approvals** - Review and approve new player registrations
- **Real-time Chat** - Coordinate with kitchen staff and manage budgets

### 👨‍🍳 Chef Panel
- **Kitchen Pipeline** - Track meal orders with card or list views
- **Menu Management** - Create, edit, and delete meal options
- **Order Status** - Update orders (Pending → Preparing → Served)
- **Budget Controller** - Set daily expenditure limits with real-time alerts
- **Work History** - Log daily shifts with timestamps and performance badges
- **Delete Functionality** - Remove individual orders or clear all orders

### 🏃 Player Panel
- **Meal Ordering** - Browse available menu items and place orders
- **Personal Dashboard** - Track personal meal history and spending
- **Profile Management** - Update personal information and preferences

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, TailwindCSS
- **Backend**: Node.js, Express, MongoDB
- **Real-time**: Polling-based data synchronization
- **Icons**: Lucide React
- **Styling**: TailwindCSS with dark mode support

## 📦 Installation

```bash
# Clone the repository
git clone https://github.com/piusgichuhi/kibagare-slams-sc.git

# Install dependencies
cd kibagare-slams-sc
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your MongoDB URI

# Start development server
npm run dev

# Build for production
npm run build