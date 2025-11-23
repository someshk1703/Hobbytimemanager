# TimeKeeper Application

## Overview

TimeKeeper is a productivity application designed to help users track tasks, schedule their time, and maintain work-life balance. The application follows a minimalist, system-based design approach inspired by Linear and Notion, emphasizing clarity, efficiency, and information hierarchy. It enables users to organize tasks into nested sections, schedule tasks with time blocks, track completion, and receive browser notifications for upcoming tasks.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build Tools**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server for fast hot module replacement
- Wouter for lightweight client-side routing
- TailwindCSS for utility-first styling with custom design tokens

**Design System**
- shadcn/ui component library (New York variant) built on Radix UI primitives
- Custom theme system supporting light/dark modes with CSS variables
- Typography using Inter font family from Google Fonts
- Consistent spacing primitives (2, 3, 4, 6, 8, 12) via Tailwind units
- Responsive layouts with mobile-first breakpoints

**State Management**
- TanStack Query (React Query) for server state management and caching
- Local React state (useState, useContext) for UI state
- Query client configured with infinite stale time and disabled automatic refetching for predictable data flow

**Key UI Patterns**
- Sidebar navigation with collapsible section tree
- Task cards with checkboxes, time ranges, and category badges
- Calendar view with weekly grid layout showing 24-hour time blocks
- Dashboard with metric cards and task lists organized by sections
- Dialog modals for creating/editing tasks and sections
- Toast notifications for user feedback

### Backend Architecture

**Server Framework**
- Express.js for HTTP server and API routing
- Node.js with ES modules (type: "module")
- Separate development and production entry points (index-dev.ts, index-prod.ts)

**Development vs Production**
- Development: Vite dev server integrated as Express middleware for hot reload
- Production: Static file serving from pre-built dist/public directory
- Runtime error overlay in development via Replit plugins

**API Design**
- RESTful API endpoints under `/api` prefix
- CRUD operations for sections and tasks
- Validation using Zod schemas with error messages via zod-validation-error
- JSON request/response format
- Middleware for request logging with timestamps and duration tracking

**Storage Layer**
- Abstracted storage interface (IStorage) for flexibility
- In-memory storage implementation (MemStorage) using Map data structures
- Schema defined with Drizzle ORM for future PostgreSQL migration
- UUID-based primary keys using crypto.randomUUID()

### Data Models

**Sections**
- Hierarchical organization with self-referencing parentId for nested structures
- Support for icons and customizable colors
- Used to categorize tasks (e.g., work projects, hobby categories)

**Tasks**
- Title, description, and completion status (0 or 1 as boolean integer)
- Associated with a section via sectionId foreign key
- Category field to distinguish "work" vs "hobby" tasks
- Time-based scheduling with startTime and endTime timestamps
- Notification tracking flag (notified) for browser notification management

### External Dependencies

**Database**
- Drizzle ORM configured for PostgreSQL with Neon serverless driver
- Connection via DATABASE_URL environment variable
- Schema migrations in ./migrations directory
- Currently using in-memory storage with ability to migrate to Postgres

**UI Component Libraries**
- Radix UI primitives for accessible, unstyled components (accordion, dialog, dropdown, popover, select, etc.)
- embla-carousel-react for carousel functionality
- react-day-picker for calendar date selection
- cmdk for command palette interfaces
- lucide-react for consistent icon system

**Form Handling**
- react-hook-form for performant form state management
- @hookform/resolvers for Zod schema integration
- Validation errors displayed inline via form field components

**Date & Time Utilities**
- date-fns for date manipulation, formatting, and comparison
- Used throughout for calendar views, task scheduling, and time range calculations

**Notifications**
- Browser Notification API for task reminders
- Custom NotificationService class that checks for upcoming tasks every minute
- Notification permission requested in settings page
- 5-minute advance notification for task start times

**Styling Tools**
- class-variance-authority (CVA) for type-safe variant-based component styling
- clsx and tailwind-merge for conditional class name composition
- PostCSS with Autoprefixer for CSS processing

**Development Tools**
- TypeScript with strict mode enabled
- ESBuild for production server bundling
- tsx for TypeScript execution in development
- Replit-specific plugins for cartographer, dev banner, and runtime error overlay