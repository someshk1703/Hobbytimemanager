import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoreVertical, Clock } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Task, Section } from "@shared/schema";
import { format } from "date-fns";

interface TaskCardProps {
  task: Task;
  section?: Section;
  onToggleComplete?: (taskId: string, completed: boolean) => void;
  onEdit?: (task: Task) => void;
  onDelete?: (taskId: string) => void;
}

export function TaskCard({ task, section, onToggleComplete, onEdit, onDelete }: TaskCardProps) {
  const startTime = new Date(task.startTime);
  const endTime = new Date(task.endTime);
  const duration = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60); // hours

  return (
    <Card
      className="p-4 hover-elevate"
      data-testid={`card-task-${task.id}`}
    >
      <div className="flex items-start gap-3">
        <Checkbox
          checked={task.completed === 1}
          onCheckedChange={(checked) =>
            onToggleComplete?.(task.id, checked as boolean)
          }
          className="mt-1"
          data-testid={`checkbox-task-${task.id}`}
        />

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3
              className={`text-base font-semibold ${
                task.completed === 1 ? "line-through text-muted-foreground" : ""
              }`}
              data-testid={`text-task-title-${task.id}`}
            >
              {task.title}
            </h3>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 shrink-0"
                  data-testid={`button-task-menu-${task.id}`}
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() => onEdit?.(task)}
                  data-testid={`button-edit-task-${task.id}`}
                >
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onDelete?.(task.id)}
                  className="text-destructive"
                  data-testid={`button-delete-task-${task.id}`}
                >
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {task.description && (
            <p className="text-sm text-muted-foreground mb-3">{task.description}</p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="gap-1">
              <Clock className="h-3 w-3" />
              {format(startTime, "HH:mm")} - {format(endTime, "HH:mm")}
            </Badge>

            <Badge
              variant="secondary"
              style={{
                backgroundColor: section?.color ? `${section.color}20` : undefined,
                borderColor: section?.color,
              }}
            >
              {task.category}
            </Badge>

            {section && (
              <Badge variant="outline">{section.name}</Badge>
            )}

            <span className="text-xs text-muted-foreground tabular-nums">
              {duration.toFixed(1)}h
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
