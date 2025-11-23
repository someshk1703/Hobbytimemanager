import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import type { Task, Section } from "@shared/schema";
import { format, startOfWeek, addDays, isSameDay, addWeeks, subWeeks } from "date-fns";
import { useState } from "react";
import { TaskDialog } from "@/components/task-dialog";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface TaskLayout {
  task: Task;
  column: number;
  totalColumns: number;
}

export default function Calendar() {
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const { toast } = useToast();

  const { data: tasks = [] } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
  });

  const { data: sections = [] } = useQuery<Section[]>({
    queryKey: ["/api/sections"],
  });

  const createTaskMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/tasks", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"], refetchType: "all" });
      setTaskDialogOpen(false);
      toast({ description: "Task created successfully" });
    },
  });

  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const hours = Array.from({ length: 24 }, (_, i) => i);

  const getTasksForDay = (day: Date) => {
    return tasks.filter((task) => isSameDay(new Date(task.startTime), day));
  };

  const getTaskPosition = (task: Task) => {
    const start = new Date(task.startTime);
    const end = new Date(task.endTime);
    const startHour = start.getHours() + start.getMinutes() / 60;
    const duration = (end.getTime() - start.getTime()) / (1000 * 60 * 60);

    return {
      top: `${(startHour / 24) * 100}%`,
      height: `${Math.max((duration / 24) * 100, 2)}%`, // Minimum 2% height
    };
  };

  // Calculate layout for overlapping tasks, grouping into clusters
  const calculateTaskLayout = (dayTasks: Task[]): TaskLayout[] => {
    if (dayTasks.length === 0) return [];

    // Sort by start time
    const sorted = [...dayTasks].sort(
      (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
    );

    const result: TaskLayout[] = [];

    // Group tasks into overlap clusters
    let currentCluster: Task[] = [];
    let clusterEnd = new Date(0);

    sorted.forEach((task, index) => {
      const taskStart = new Date(task.startTime);
      const taskEnd = new Date(task.endTime);

      // Check if this task overlaps with current cluster
      if (currentCluster.length === 0 || taskStart < clusterEnd) {
        // Add to current cluster
        currentCluster.push(task);
        clusterEnd = new Date(Math.max(clusterEnd.getTime(), taskEnd.getTime()));
      } else {
        // Process previous cluster with fresh state
        const clusterLayout = layoutCluster(currentCluster);
        result.push(...clusterLayout);

        // Start new cluster
        currentCluster = [task];
        clusterEnd = taskEnd;
      }

      // Process last cluster
      if (index === sorted.length - 1 && currentCluster.length > 0) {
        const clusterLayout = layoutCluster(currentCluster);
        result.push(...clusterLayout);
      }
    });

    return result;
  };

  // Layout tasks within a single overlap cluster
  const layoutCluster = (clusterTasks: Task[]): TaskLayout[] => {
    if (clusterTasks.length === 1) {
      return [{ task: clusterTasks[0], column: 0, totalColumns: 1 }];
    }

    const columns: Array<{ task: Task; end: Date }> = [];
    const layout: TaskLayout[] = [];

    clusterTasks.forEach((task) => {
      const start = new Date(task.startTime);
      const end = new Date(task.endTime);

      // Find first available column
      let columnIndex = columns.findIndex((col) => col.end <= start);

      if (columnIndex === -1) {
        // Need a new column
        columnIndex = columns.length;
        columns.push({ task, end });
      } else {
        // Reuse existing column
        columns[columnIndex] = { task, end };
      }

      layout.push({
        task,
        column: columnIndex,
        totalColumns: 0, // Will be updated after processing all tasks
      });
    });

    // Update totalColumns for all tasks in this cluster
    const totalColumns = columns.length;
    return layout.map((l) => ({ ...l, totalColumns }));
  };

  const getSectionById = (id: string) => sections.find((s) => s.id === id);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-3xl font-semibold" data-testid="text-calendar-title">
            Calendar
          </h1>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentWeek(subWeeks(currentWeek, 1))}
              data-testid="button-previous-week"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm font-medium min-w-[200px] text-center">
              {format(weekStart, "MMM d")} - {format(addDays(weekStart, 6), "MMM d, yyyy")}
            </span>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentWeek(addWeeks(currentWeek, 1))}
              data-testid="button-next-week"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentWeek(new Date())}
              data-testid="button-today"
            >
              Today
            </Button>
          </div>
        </div>
        <Button onClick={() => setTaskDialogOpen(true)} data-testid="button-create-task-calendar">
          <Plus className="h-4 w-4 mr-2" />
          New Task
        </Button>
      </div>

      <Card className="overflow-hidden">
        <div className="grid grid-cols-8 border-b">
          <div className="p-3 border-r bg-muted/50">
            <div className="text-xs font-medium text-muted-foreground">Time</div>
          </div>
          {weekDays.map((day, index) => {
            const isToday = isSameDay(day, new Date());
            return (
              <div
                key={index}
                className={`p-3 border-r text-center ${
                  isToday ? "bg-primary/5" : ""
                }`}
                data-testid={`header-day-${index}`}
              >
                <div className="text-xs font-medium text-muted-foreground">
                  {format(day, "EEE")}
                </div>
                <div
                  className={`text-lg font-semibold ${
                    isToday ? "text-primary" : ""
                  }`}
                >
                  {format(day, "d")}
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-8 relative">
          <div className="border-r">
            {hours.map((hour) => (
              <div
                key={hour}
                className="h-16 border-b p-2 text-xs text-muted-foreground text-right"
              >
                {format(new Date().setHours(hour, 0, 0, 0), "HH:mm")}
              </div>
            ))}
          </div>

          {weekDays.map((day, dayIndex) => {
            const dayTasks = getTasksForDay(day);
            const taskLayout = calculateTaskLayout(dayTasks);
            const isToday = isSameDay(day, new Date());

            return (
              <div
                key={dayIndex}
                className={`border-r relative ${isToday ? "bg-primary/5" : ""}`}
                data-testid={`calendar-day-${dayIndex}`}
              >
                {hours.map((hour) => (
                  <div key={hour} className="h-16 border-b" />
                ))}

                <div className="absolute inset-0 pointer-events-none overflow-hidden">
                  {taskLayout.map(({ task, column, totalColumns }) => {
                    const position = getTaskPosition(task);
                    const section = getSectionById(task.sectionId);
                    const width = `${(1 / totalColumns) * 100}%`;
                    const left = `${(column / totalColumns) * 100}%`;

                    return (
                      <div
                        key={task.id}
                        className="absolute rounded-md p-2 pointer-events-auto overflow-hidden"
                        style={{
                          top: position.top,
                          height: position.height,
                          left,
                          width,
                          backgroundColor: section?.color ? `${section.color}20` : "hsl(var(--primary) / 0.1)",
                          borderLeft: `3px solid ${section?.color || "hsl(var(--primary))"}`,
                          minHeight: "2rem",
                        }}
                        data-testid={`calendar-task-${task.id}`}
                      >
                        <div className="text-xs font-semibold truncate">
                          {task.title}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {format(new Date(task.startTime), "HH:mm")} -{" "}
                          {format(new Date(task.endTime), "HH:mm")}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <TaskDialog
        open={taskDialogOpen}
        onOpenChange={setTaskDialogOpen}
        onSubmit={(data) => createTaskMutation.mutate(data)}
        sections={sections}
      />
    </div>
  );
}
