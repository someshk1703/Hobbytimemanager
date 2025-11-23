import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Task, Section } from "@shared/schema";
import { BarChart3, TrendingUp, Clock, Target } from "lucide-react";

export default function Analytics() {
  const { data: tasks = [] } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
  });

  const { data: sections = [] } = useQuery<Section[]>({
    queryKey: ["/api/sections"],
  });

  const calculateTotalHours = (taskList: Task[]) => {
    return taskList.reduce((total, task) => {
      const start = new Date(task.startTime);
      const end = new Date(task.endTime);
      return total + (end.getTime() - start.getTime()) / (1000 * 60 * 60);
    }, 0);
  };

  const workTasks = tasks.filter((t) => t.category === "work");
  const hobbyTasks = tasks.filter((t) => t.category === "hobby");
  const completedTasks = tasks.filter((t) => t.completed === 1);

  const workHours = calculateTotalHours(workTasks);
  const hobbyHours = calculateTotalHours(hobbyTasks);
  const totalHours = workHours + hobbyHours;

  const sectionStats = sections.map((section) => {
    const sectionTasks = tasks.filter((t) => t.sectionId === section.id);
    const hours = calculateTotalHours(sectionTasks);
    const completedCount = sectionTasks.filter((t) => t.completed === 1).length;

    return {
      section,
      hours,
      taskCount: sectionTasks.length,
      completedCount,
      completionRate:
        sectionTasks.length > 0
          ? Math.round((completedCount / sectionTasks.length) * 100)
          : 0,
    };
  }).sort((a, b) => b.hours - a.hours);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-semibold" data-testid="text-analytics-title">
          Analytics
        </h1>
        <p className="text-muted-foreground">Insights into your time and productivity</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Time Tracked</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums" data-testid="text-total-time">
              {totalHours.toFixed(1)}h
            </div>
            <p className="text-xs text-muted-foreground">Across all tasks</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Work Time</CardTitle>
            <BarChart3 className="h-4 w-4 text-chart-1" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums text-chart-1" data-testid="text-work-time">
              {workHours.toFixed(1)}h
            </div>
            <p className="text-xs text-muted-foreground">
              {totalHours > 0 ? Math.round((workHours / totalHours) * 100) : 0}% of total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Hobby Time</CardTitle>
            <TrendingUp className="h-4 w-4 text-chart-2" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums text-chart-2" data-testid="text-hobby-time">
              {hobbyHours.toFixed(1)}h
            </div>
            <p className="text-xs text-muted-foreground">
              {totalHours > 0 ? Math.round((hobbyHours / totalHours) * 100) : 0}% of total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed Tasks</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-completed-count">
              {completedTasks.length}
            </div>
            <p className="text-xs text-muted-foreground">
              {tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0}% completion rate
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Time by Section</CardTitle>
          <CardDescription>Hours spent in each section</CardDescription>
        </CardHeader>
        <CardContent>
          {sectionStats.length === 0 ? (
            <div className="text-sm text-muted-foreground text-center py-8">
              No sections yet. Create sections to see analytics.
            </div>
          ) : (
            <div className="space-y-4">
              {sectionStats.map((stat) => (
                <div key={stat.section.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="h-4 w-4 rounded-sm"
                        style={{ backgroundColor: stat.section.color }}
                      />
                      <span className="font-medium">{stat.section.name}</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-muted-foreground">
                        {stat.taskCount} tasks
                      </span>
                      <span className="font-semibold tabular-nums">
                        {stat.hours.toFixed(1)}h
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${totalHours > 0 ? (stat.hours / totalHours) * 100 : 0}%`,
                          backgroundColor: stat.section.color,
                        }}
                      />
                    </div>
                    <span className="text-xs text-muted-foreground w-12 text-right">
                      {stat.completionRate}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
