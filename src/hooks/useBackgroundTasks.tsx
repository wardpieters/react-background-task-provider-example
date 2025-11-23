import { useContext } from "react";
import { BackgroundTaskContext } from "../contexts/BackgroundTaskContext";

export const useBackgroundTasks = () => {
  const ctx = useContext(BackgroundTaskContext);

  if (!ctx) {
    throw new Error("useBackgroundTasks must be used inside provider");
  }

  return ctx;
};
