"use client";
import { Intent } from "./intent";
import { addTask, completeTask, listTasks } from "../lib/tasks";

export type RouterHooks = {
  speak(text: string): void;
  banner(msg: string): void;
};

export async function routeIntent(intent: Intent, hooks: RouterHooks) {
  switch (intent.kind) {
    case "add_task": {
      if (intent.title) {
        addTask(intent.title);
        hooks.banner(`Task added: ${intent.title}`);
        hooks.speak("Task added");
      } else {
        hooks.speak("Please say the task title");
      }
      break;
    }
    case "complete_task": {
      const tasks = listTasks();
      const next = tasks.find((t) => !t.completedAt);
      if (next) {
        completeTask(next.id);
        hooks.banner(`Completed: ${next.title}`);
        hooks.speak("Task completed");
      } else {
        hooks.speak("No open tasks found");
      }
      break;
    }
    case "recall": {
      // Navigate to Ask page with query param to run server retrieval
      const q = encodeURIComponent(intent.question);
      window.location.href = `/?q=${q}`;
      break;
    }
    case "identify": {
      hooks.speak("Identification not available on web yet");
      break;
    }
    case "unknown": {
      hooks.speak("I didn't get that");
      break;
    }
  }
}


