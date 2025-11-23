import { Home, Calendar, BarChart3, Settings, ChevronRight, Plus } from "lucide-react";
import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useQuery } from "@tanstack/react-query";
import type { Section, Task } from "@shared/schema";
import { useState } from "react";

const navItems = [
  { title: "Dashboard", url: "/", icon: Home },
  { title: "Calendar", url: "/calendar", icon: Calendar },
  { title: "Analytics", url: "/analytics", icon: BarChart3 },
];

export function AppSidebar() {
  const [location] = useLocation();
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());

  const { data: sections = [] } = useQuery<Section[]>({
    queryKey: ["/api/sections"],
  });

  const { data: tasks = [] } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
  });

  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(sectionId)) {
        next.delete(sectionId);
      } else {
        next.add(sectionId);
      }
      return next;
    });
  };

  // Build section hierarchy
  const rootSections = sections.filter((s) => !s.parentId);
  const getSectionChildren = (parentId: string) =>
    sections.filter((s) => s.parentId === parentId);
  const getSectionTasks = (sectionId: string) =>
    tasks.filter((t) => t.sectionId === sectionId);

  const renderSection = (section: Section, level = 0) => {
    const children = getSectionChildren(section.id);
    const sectionTasks = getSectionTasks(section.id);
    const isExpanded = expandedSections.has(section.id);
    const hasChildren = children.length > 0;

    return (
      <SidebarMenuItem key={section.id}>
        <Collapsible open={isExpanded} onOpenChange={() => toggleSection(section.id)}>
          <div className="flex items-center gap-2" style={{ paddingLeft: `${level * 1.5}rem` }}>
            {hasChildren && (
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 shrink-0"
                  data-testid={`button-toggle-section-${section.id}`}
                >
                  <ChevronRight
                    className={`h-4 w-4 transition-transform ${isExpanded ? "rotate-90" : ""}`}
                  />
                </Button>
              </CollapsibleTrigger>
            )}
            {!hasChildren && <div className="w-6" />}
            <SidebarMenuButton
              asChild
              className="flex-1"
              data-testid={`link-section-${section.id}`}
            >
              <Link href={`/section/${section.id}`}>
                <div
                  className="h-3 w-3 rounded-sm shrink-0"
                  style={{ backgroundColor: section.color }}
                />
                <span className="flex-1 truncate">{section.name}</span>
                {sectionTasks.length > 0 && (
                  <Badge variant="secondary" className="h-5 px-1.5 text-xs">
                    {sectionTasks.length}
                  </Badge>
                )}
              </Link>
            </SidebarMenuButton>
          </div>
          {hasChildren && (
            <CollapsibleContent>
              <SidebarMenu>
                {children.map((child) => renderSection(child, level + 1))}
              </SidebarMenu>
            </CollapsibleContent>
          )}
        </Collapsible>
      </SidebarMenuItem>
    );
  };

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold">TimeKeeper</h1>
          <Button
            size="icon"
            variant="default"
            data-testid="button-add-task"
            onClick={() => document.dispatchEvent(new Event("open-task-dialog"))}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url}
                    data-testid={`link-nav-${item.title.toLowerCase()}`}
                  >
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <div className="flex items-center justify-between px-2">
            <SidebarGroupLabel>Sections</SidebarGroupLabel>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              data-testid="button-add-section"
              onClick={() => document.dispatchEvent(new Event("open-section-dialog"))}
            >
              <Plus className="h-3 w-3" />
            </Button>
          </div>
          <SidebarGroupContent>
            <SidebarMenu>
              {rootSections.map((section) => renderSection(section))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild data-testid="link-settings">
              <Link href="/settings">
                <Settings className="h-4 w-4" />
                <span>Settings</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
