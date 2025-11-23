import type { Task } from "@shared/schema";
import { queryClient } from "./queryClient";

export class NotificationService {
  private checkInterval: number | null = null;
  private notifiedTasks = new Set<string>();

  start() {
    // Request permission if not already granted
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }

    // Clear existing interval
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
    }

    // Check every minute for upcoming tasks, pulling fresh data from query cache
    this.checkInterval = window.setInterval(() => {
      const tasks = queryClient.getQueryData<Task[]>(["/api/tasks"]) || [];
      this.checkUpcomingTasks(tasks);
    }, 60000);

    // Also check immediately
    const tasks = queryClient.getQueryData<Task[]>(["/api/tasks"]) || [];
    this.checkUpcomingTasks(tasks);
  }

  stop() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
  }

  private checkUpcomingTasks(tasks: Task[]) {
    if ("Notification" in window && Notification.permission === "granted") {
      const now = new Date();
      const fiveMinutesFromNow = new Date(now.getTime() + 5 * 60000);

      tasks.forEach((task) => {
        // Skip if already notified or completed
        if (this.notifiedTasks.has(task.id) || task.completed === 1) {
          return;
        }

        const taskStart = new Date(task.startTime);

        // Notify if task starts within 5 minutes
        if (taskStart <= fiveMinutesFromNow && taskStart > now) {
          this.sendNotification(task);
          this.notifiedTasks.add(task.id);
        }
      });

      // Clean up notified tasks that have passed or been deleted
      const taskIds = new Set(tasks.map((t) => t.id));
      this.notifiedTasks.forEach((id) => {
        if (!taskIds.has(id)) {
          this.notifiedTasks.delete(id);
        }
      });
    }
  }

  private sendNotification(task: Task) {
    const startTime = new Date(task.startTime);
    const timeUntil = Math.round((startTime.getTime() - Date.now()) / 60000);

    new Notification("Task Starting Soon", {
      body: `${task.title} starts in ${timeUntil} minute${timeUntil !== 1 ? "s" : ""}`,
      icon: "/favicon.png",
      tag: task.id,
    });
  }

  clearNotified(taskId: string) {
    this.notifiedTasks.delete(taskId);
  }

  reset() {
    this.notifiedTasks.clear();
  }
}

export const notificationService = new NotificationService();
