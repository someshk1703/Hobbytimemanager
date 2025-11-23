# Time Keeper Application - Design Guidelines

## Design Approach
**System-Based Approach** inspired by Linear's minimalism and Notion's organizational flexibility. This productivity tool prioritizes clarity, efficiency, and information hierarchy over visual flair.

**Key Design Principles:**
- Information density without clutter
- Clear visual hierarchy for nested sections
- Instant scanability of schedules and tasks
- Minimal distractions to maintain focus

## Typography
**Font Stack:** Inter (via Google Fonts CDN)
- **Headings:** 600 weight, sizes from text-3xl (page titles) to text-lg (section headers)
- **Body Text:** 400 weight, text-base for primary content, text-sm for metadata
- **Data/Numbers:** 500 weight, tabular-nums for time displays and metrics
- **Labels:** 500 weight, text-xs uppercase with tracking-wide for category tags

## Layout System
**Spacing Primitives:** Tailwind units of 2, 3, 4, 6, 8, and 12
- Component padding: p-4 or p-6
- Section spacing: space-y-6 or space-y-8
- Card gaps: gap-4
- Tight element spacing: gap-2 or gap-3

**Grid Structure:**
- Main dashboard: Sidebar (280px fixed) + Main content area (flex-1)
- Task lists: Single column, full-width cards
- Calendar view: CSS Grid with 7 columns (days) and dynamic rows
- Stats dashboard: 2-3 column grid (grid-cols-1 md:grid-cols-2 lg:grid-cols-3)

## Component Library

### Navigation
**Sidebar:** Fixed left sidebar with nested navigation tree
- Top: App logo/title and quick-add button
- Middle: Collapsible section tree (work/hobbies with sub-sections)
- Bottom: Settings and user profile
- Indent nested items by pl-6 per level, use subtle connecting lines

### Task Components
**Task Card:** Clean, scannable card design
- Left: Checkbox (16px) + Task title (text-base, 600 weight)
- Center: Time range badge (text-sm, rounded-full px-3 py-1)
- Right: Category tag + overflow menu
- Hover state: Subtle elevation with shadow-sm
- Include visual progress bar at bottom for tasks with duration

**Section Headers:** 
- Text-lg, 600 weight with item count badge
- Collapse/expand icon on left
- Add section button on hover

### Calendar/Timetable View
**Week View:** Primary scheduling interface
- Header: Days of week with date numbers
- Time slots: 30-minute or 1-hour increments on Y-axis
- Task blocks: Rounded rectangles spanning time duration, category-colored left border
- Current time indicator: Horizontal line with subtle animation
- Grid lines: Subtle borders (border-gray-200 equivalent)

**Day View:** Detailed single-day timeline
- Larger time blocks for better readability
- More task details visible (description preview)
- Gaps between tasks clearly visible

### Dashboard Widgets
**Balance Metrics Card:**
- Donut chart showing work vs. hobbies time split
- Large percentage numbers (text-4xl, 700 weight)
- Small trend indicators (+2h this week)

**Progress Cards:**
- Per-section progress bars
- Time spent numbers (text-2xl)
- Weekly comparison data

**Upcoming Tasks Panel:**
- Compact list view (next 5 tasks)
- Time until start (e.g., "in 2h 15m")
- Quick action buttons

### Forms & Inputs
**Task Creation Modal:**
- Clean overlay with max-w-2xl centered
- Fields: Title, Description (textarea), Start/End time pickers, Section dropdown (hierarchical), Category selector
- Time pickers: Custom component with hour/minute selectors
- Section selector: Nested dropdown showing full hierarchy path

### Notifications
**Browser Notification Cards:**
- Task name + time
- Quick "Dismiss" or "Snooze 10min" actions
- Category-colored accent

## Data Visualization
**Charts:** Use Chart.js for donut/pie charts and bar graphs
- Restrained palette using category colors
- Clean axes and labels
- Hover states showing exact values

## Interaction Patterns
**Drag & Drop:** Enable for task rescheduling in calendar view
- Visual feedback during drag (opacity, shadow)
- Drop zones highlighted
- Snap to time grid

**Nested Sections:** 
- Expand/collapse with smooth transitions
- Breadcrumb trail when deep in hierarchy
- Visual indentation and connecting lines

**Quick Actions:**
- Right-click context menus on tasks
- Keyboard shortcuts displayed in tooltips (e.g., "N" for new task)

## Icons
**Heroicons** (outline style) via CDN
- Navigation: home, calendar, chart-bar, cog
- Actions: plus, trash, pencil, check
- Time: clock, bell
- Status: check-circle, x-circle

## Images
No hero images required - this is a productivity dashboard, not a marketing site. Focus on functional UI with clear information architecture.