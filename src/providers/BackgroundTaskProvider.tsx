import React, { useCallback, useRef, useState } from "react";
import {
  type BackgroundTaskStatus,
  type BackgroundTaskRunner,
  BackgroundTaskContext,
} from "../contexts/BackgroundTaskContext";

export const BackgroundTaskProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useState<BackgroundTaskStatus[]>([]);
  const tasksRef = useRef<Record<string, BackgroundTaskStatus>>({});

  const updateStatus = (id: string, updates: Partial<BackgroundTaskStatus>) => {
    if (!tasksRef.current[id]) return;

    tasksRef.current[id] = { ...tasksRef.current[id], ...updates };
    setTasks((curr) => curr.map((t) => (t.id === id ? { ...t, ...updates } : t)));
  };

  const createInitialStatus = (id: string): BackgroundTaskStatus => ({
    id,
    progress: 0,
    isPaused: false,
    isCompleted: false,
    isError: false,
    error: null,
    isCancelled: false,
  });

  const startTask = useCallback((taskFn: BackgroundTaskRunner): string => {
    const id = crypto.randomUUID();
    const initial = createInitialStatus(id);
    tasksRef.current[id] = initial;
    setTasks((t) => [...t, initial]);

    const getStatus = () => tasksRef.current[id];
    const setStatus = (updates: Partial<BackgroundTaskStatus>) => updateStatus(id, updates);

    const shouldPause = async () => {
      while (tasksRef.current[id].isPaused) {
        await new Promise((r) => setTimeout(r, 200));
      }
    };

    const shouldCancel = () => {
      // Cancel the task if it does not exist (anymore), or is marked as cancelled.
      if (!tasksRef.current[id] || tasksRef.current[id].isCancelled) {
        throw new Error("Task cancelled");
      }
    };

    (async () => {
      try {
        await taskFn({ getStatus, setStatus, shouldPause, shouldCancel });
        updateStatus(id, { isCompleted: true });
      } catch (err: unknown) {
        updateStatus(id, { isError: true, error: err });
      }
    })();

    return id;
  }, []);

  const pauseTask = (id: string) => updateStatus(id, { isPaused: true });
  const resumeTask = (id: string) => updateStatus(id, { isPaused: false });
  const cancelTask = (id: string) => {
    updateStatus(id, { isCancelled: true });
    if (tasksRef.current[id]) {
      tasksRef.current[id].isCancelled = true;
    }

    // Then remove from state completely
    setTasks((curr) => curr.filter((t) => t.id !== id));
    delete tasksRef.current[id];
  };

  const getTaskStatusString = (id: string): string => {
    const task = tasksRef.current[id];
    if (!task) return "unknown";

    if (task.isCancelled) return "cancelled";
    if (task.isError) return "error";
    if (task.isPaused) return "paused";
    if (task.isCompleted) return "completed";
    return "running";
  };

  return (
    <BackgroundTaskContext.Provider
      value={{
        tasks,
        startTask,
        pauseTask,
        resumeTask,
        cancelTask,
        getTaskStatusString,
      }}
    >
      {children}
    </BackgroundTaskContext.Provider>
  );
};
