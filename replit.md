# Sistema de Gestão de Pedidos - PWA

## Overview

This is a Progressive Web Application (PWA) for order management, built specifically for businesses that handle various product categories including stationery, MDF, and sublimation items. The system provides real-time order tracking, comprehensive reporting, and offline capabilities for mobile-first usage.

The application is designed as a full-stack TypeScript solution with a React frontend and Express backend, featuring real-time synchronization through WebSockets and robust data persistence with PostgreSQL.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes (August 2025)

✓ Implemented complete order management PWA system
✓ Created blue professional interface matching user design requirements
✓ Added smart value input fields (no need to type ,00 for whole numbers)
✓ Implemented automatic payment calculation when status is set to "paid"
✓ Added real-time remaining amount display
✓ Configured for multi-device synchronization (2 PCs + Android smartphone)
✓ Added backup and restore functionality
✓ Implemented PWA features for installation on Windows 11 and mobile devices
✓ Configured Netlify deployment with serverless functions
✓ Created complete PWA with offline capabilities and global access

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for development
- **UI Components**: Shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens and responsive design
- **State Management**: TanStack Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation
- **PWA Features**: Service worker implementation for offline functionality and app-like experience

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Design**: RESTful endpoints with structured error handling
- **Real-time Updates**: WebSocket server for live order synchronization
- **Development Setup**: Vite middleware integration for seamless full-stack development

### Data Storage Solutions
- **Database**: PostgreSQL with Neon serverless hosting
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema**: Well-defined relational schema with orders, order items, and user entities
- **Migrations**: Drizzle Kit for database schema management

### Authentication and Authorization
- **Session Management**: PostgreSQL-based session storage using connect-pg-simple
- **User System**: Basic user authentication with username-based login

### Core Data Models
- **Orders**: Main entity with client information, status tracking, and financial data
- **Order Items**: Individual products with categories (stationery, MDF, sublimation)
- **Users**: System users for access control
- **Enums**: Predefined status values (production, ready, delivered, paid) and origin channels (WhatsApp, Messenger, Instagram)

### Real-time Features
- **WebSocket Integration**: Live updates for order changes across all connected clients
- **Offline Support**: Service worker caching for offline order viewing and creation
- **Progressive Enhancement**: Graceful degradation when network connectivity is limited

### Business Logic
- **Order Workflow**: Complete order lifecycle from creation to payment
- **Multi-channel Support**: Orders can originate from various social media platforms
- **Financial Tracking**: Built-in payment tracking with partial payment support
- **Category Management**: Product categorization for better organization and reporting

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Drizzle ORM**: Type-safe database operations and schema management

### Frontend Libraries
- **Radix UI**: Accessible, unstyled UI primitives for complex components
- **TanStack Query**: Server state management with caching and synchronization
- **React Hook Form**: Performant form handling with validation
- **Zod**: Runtime type validation and schema definition
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library for consistent UI elements

### Development Tools
- **Vite**: Fast development server and build tool
- **TypeScript**: Static type checking and enhanced developer experience
- **ESBuild**: Fast JavaScript bundler for production builds
- **Replit Integration**: Development environment optimization for Replit platform

### PWA Infrastructure
- **Service Worker**: Custom implementation for offline capabilities
- **Web App Manifest**: Native app-like installation and behavior
- **WebSocket**: Real-time communication protocol for live updates

### External APIs and Integrations
- **Social Media Origins**: Support for orders from WhatsApp, Messenger, and Instagram
- **Font Integration**: Google Fonts (Inter) for consistent typography
- **PWA Standards**: Compliance with Progressive Web App best practices