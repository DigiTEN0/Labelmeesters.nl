# EnergyCheck

## Overview
A Dutch energy label and housing assessment service application. Users can check their property address, select energy-related services (energy labels, WWS point calculations, NEN 2580 measurements), and request quotes.

## Project Structure
- `client/` - React frontend with Vite
- `server/` - Express.js backend
- `shared/` - Shared TypeScript schemas and types (Drizzle ORM)
- `attached_assets/` - Project assets

## Tech Stack
- **Frontend**: React 18, Vite, TailwindCSS, Radix UI
- **Backend**: Express 5, TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Build**: TSX, esbuild

## Commands
- `npm run dev` - Start development server (port 5000)
- `npm run build` - Build for production
- `npm run start` - Run production server
- `npm run db:push` - Push database schema changes

## Database
Uses PostgreSQL (Neon-backed). Schema defined in `shared/schema.ts`.

## Recent Changes
- 2026-01-30: Initial import and Replit setup
