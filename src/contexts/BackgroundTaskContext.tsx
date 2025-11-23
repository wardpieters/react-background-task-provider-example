import { createContext } from "react";

export type BackgroundTaskStatus = {
  id: string;
  progress: number;
  isPaused: boolean;
  isCompleted: boolean;
  isError: boolean;
  error: unknown | null;
  isCancelled: boolean;
};

export type BackgroundTaskRunner = (params: {
  getStatus: () => BackgroundTaskStatus;
  setStatus: (updates: Partial<BackgroundTaskStatus>) => void;
  shouldPause: () => Promise<void>;
  shouldCancel: () => void | never;
}) => Promise<void> | void;

export type BackgroundTaskContextValue = {
  tasks: BackgroundTaskStatus[];
  startTask: (fn: BackgroundTaskRunner) => string;
  pauseTask: (id: string) => void;
  resumeTask: (id: string) => void;
  cancelTask: (id: string) => void;
  getTaskStatusString: (id: string) => string;
};

export const BackgroundTaskContext = createContext<BackgroundTaskContextValue | null>(null);
