import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Clock, TrendingUp, CheckCircle2 } from "lucide-react";
import { TaskCard } from "@/components/task-card";
import type { Task, Section } from "@shared/schema";
import { format, isToday, isTomorrow, addHours } from "date-fns";
import { useState, useEffect } from "react";
import { TaskDialog } from "@/components/task-dialog";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { DashboardSkeleton } from "@/components/loading-skeleton";
import { notificationService } from "@/lib/notifications";

export default function Dashboard() {
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const { toast } = useToast();

  const { data: tasks = [], isLoading: tasksLoading, isError: tasksError } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
  });

  const { data: sections = [], isLoading: sectionsLoading, isError: sectionsError } = useQuery<Section[]>({
    queryKey: ["/api/sections"],
  });

  // Start notification service on mount
  useEffect(() => {
    notificationService.start();
    return () => {
      notificationService.stop();
    };
  }, []);

  const createTaskMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/tasks", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"], refetchType: "all" });
      setTaskDialogOpen(false);
      toast({ description: "Task created successfully" });
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      apiRequest("PATCH", `/api/tasks/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"], refetchType: "all" });
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/tasks/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"], refetchType: "all" });
      toast({ description: "Task deleted" });
    },
  });

  // Calculate metrics
  const now = new Date();
  const todayTasks = tasks.filter((t) => isToday(new Date(t.startTime)));
  const upcomingTasks = tasks
    .filter((t) => new Date(t.startTime) > now && new Date(t.startTime) < addHours(now, 24))
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
    .slice(0, 5);

  const completedTasks = tasks.filter((t) => t.completed === 1).length;
  const totalTasks = tasks.length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const workTasks = tasks.filter((t) => t.category === "work");
  const hobbyTasks = tasks.filter((t) => t.category === "hobby");

  const calculateTotalHours = (taskList: Task[]) => {
    return taskList.reduce((total, task) => {
      const start = new Date(task.startTime);
      const end = new Date(task.endTime);
      return total + (end.getTime() - start.getTime()) / (1000 * 60 * 60);
    }, 0);
  };

  const workHours = calculateTotalHours(workTasks);
  const hobbyHours = calculateTotalHours(hobbyTasks);
  const totalHours = workHours + hobbyHours;
  const workPercentage = totalHours > 0 ? Math.round((workHours / totalHours) * 100) : 50;

  const getSectionById = (id: string) => sections.find((s) => s.id === id);

  const handleToggleComplete = (taskId: string, completed: boolean) => {
    updateTaskMutation.mutate({
      id: taskId,
      data: { completed: completed ? 1 : 0 },
    });
  };

  const handleDeleteTask = (taskId: string) => {
    deleteTaskMutation.mutate(taskId);
  };

  if (tasksLoading || sectionsLoading) {
    return <DashboardSkeleton />;
  }

  if (tasksError || sectionsError) {
    return (
      <div className="p-6 space-y-6">
        <Card className="p-8">
          <div className="text-center space-y-3">
            <h2 className="text-2xl font-semibold text-destructive">Error Loading Data</h2>
            <p className="text-muted-foreground">
              There was a problem loading your tasks and sections. Please refresh the page.
            </p>
            <Button onClick={() => window.location.reload()}>Refresh Page</Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold" data-testid="text-dashboard-title">
            Dashboard
          </h1>
          <p className="text-muted-foreground">
            {format(now, "EEEE, MMMM d, yyyy")}
          </p>
        </div>
        <Button onClick={() => setTaskDialogOpen(true)} data-testid="button-create-task">
          <Plus className="h-4 w-4 mr-2" />
          New Task
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Tasks</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-today-tasks">
              {todayTasks.length}
            </div>
            <p className="text-xs text-muted-foreground">
              {todayTasks.filter((t) => t.completed === 1).length} completed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-completion-rate">
              {completionRate}%
            </div>
            <p className="text-xs text-muted-foreground">
              {completedTasks} of {totalTasks} tasks
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Work / Hobby Balance</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums" data-testid="text-work-balance">
              {workPercentage}% / {100 - workPercentage}%
            </div>
            <p className="text-xs text-muted-foreground">
              {workHours.toFixed(1)}h work, {hobbyHours.toFixed(1)}h hobbies
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums" data-testid="text-total-hours">
              {totalHours.toFixed(1)}h
            </div>
            <p className="text-xs text-muted-foreground">Scheduled across all tasks</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Today's Schedule</CardTitle>
            <CardDescription>Tasks scheduled for today</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {todayTasks.length === 0 ? (
              <div className="text-sm text-muted-foreground text-center py-8">
                No tasks scheduled for today
              </div>
            ) : (
              todayTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  section={getSectionById(task.sectionId)}
                  onToggleComplete={handleToggleComplete}
                  onDelete={handleDeleteTask}
                />
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Upcoming Tasks</CardTitle>
            <CardDescription>Next 24 hours</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingTasks.length === 0 ? (
              <div className="text-sm text-muted-foreground text-center py-8">
                No upcoming tasks
              </div>
            ) : (
              upcomingTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  section={getSectionById(task.sectionId)}
                  onToggleComplete={handleToggleComplete}
                  onDelete={handleDeleteTask}
                />
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <TaskDialog
        open={taskDialogOpen}
        onOpenChange={setTaskDialogOpen}
        onSubmit={(data) => createTaskMutation.mutate(data)}
        sections={sections}
      />
    </div>
  );
}
