import {
  type Section,
  type InsertSection,
  type Task,
  type InsertTask,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Sections
  getSections(): Promise<Section[]>;
  getSection(id: string): Promise<Section | undefined>;
  createSection(section: InsertSection): Promise<Section>;
  updateSection(id: string, section: Partial<InsertSection>): Promise<Section | undefined>;
  deleteSection(id: string): Promise<boolean>;

  // Tasks
  getTasks(): Promise<Task[]>;
  getTask(id: string): Promise<Task | undefined>;
  getTasksBySection(sectionId: string): Promise<Task[]>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, task: Partial<Task>): Promise<Task | undefined>;
  deleteTask(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private sections: Map<string, Section>;
  private tasks: Map<string, Task>;

  constructor() {
    this.sections = new Map();
    this.tasks = new Map();
  }

  // Sections
  async getSections(): Promise<Section[]> {
    return Array.from(this.sections.values());
  }

  async getSection(id: string): Promise<Section | undefined> {
    return this.sections.get(id);
  }

  async createSection(insertSection: InsertSection): Promise<Section> {
    const id = randomUUID();
    const section: Section = {
      ...insertSection,
      id,
      parentId: insertSection.parentId || null,
      icon: insertSection.icon || null,
    };
    this.sections.set(id, section);
    return section;
  }

  async updateSection(
    id: string,
    updates: Partial<InsertSection>
  ): Promise<Section | undefined> {
    const section = this.sections.get(id);
    if (!section) return undefined;

    const updated: Section = { ...section, ...updates };
    this.sections.set(id, updated);
    return updated;
  }

  async deleteSection(id: string): Promise<boolean> {
    return this.sections.delete(id);
  }

  // Tasks
  async getTasks(): Promise<Task[]> {
    return Array.from(this.tasks.values());
  }

  async getTask(id: string): Promise<Task | undefined> {
    return this.tasks.get(id);
  }

  async getTasksBySection(sectionId: string): Promise<Task[]> {
    return Array.from(this.tasks.values()).filter((t) => t.sectionId === sectionId);
  }

  async createTask(insertTask: InsertTask): Promise<Task> {
    const id = randomUUID();
    const task: Task = {
      ...insertTask,
      id,
      description: insertTask.description || null,
      startTime: new Date(insertTask.startTime),
      endTime: new Date(insertTask.endTime),
      completed: insertTask.completed || 0,
      notified: 0,
    };
    this.tasks.set(id, task);
    return task;
  }

  async updateTask(id: string, updates: Partial<Task>): Promise<Task | undefined> {
    const task = this.tasks.get(id);
    if (!task) return undefined;

    const updated: Task = {
      ...task,
      ...updates,
      startTime: updates.startTime
        ? new Date(updates.startTime)
        : task.startTime,
      endTime: updates.endTime ? new Date(updates.endTime) : task.endTime,
    };
    this.tasks.set(id, updated);
    return updated;
  }

  async deleteTask(id: string): Promise<boolean> {
    return this.tasks.delete(id);
  }
}

export const storage = new MemStorage();
