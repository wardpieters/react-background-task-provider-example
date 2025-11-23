import { type PropsWithChildren } from "react";
import { BackgroundTaskProvider } from "./BackgroundTaskProvider";

export default function Providers({ children }: PropsWithChildren) {
  return <BackgroundTaskProvider>{children}</BackgroundTaskProvider>;
}
