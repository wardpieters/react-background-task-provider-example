import "./App.css";
import { useBackgroundTasks } from "./hooks/useBackgroundTasks";

function App() {
  const { tasks, startTask, pauseTask, resumeTask, cancelTask, getTaskStatusString } =
    useBackgroundTasks();

  const startExampleTask = () => {
    startTask(async ({ setStatus, getStatus, shouldPause, shouldCancel }) => {
      for (let i = 0; i <= 100; i += 10) {
        shouldCancel();
        await shouldPause();

        console.log("Status:", getStatus());

        // simulate work
        await new Promise((r) => setTimeout(r, 1000));

        setStatus({ progress: i });
      }
    });
  };

  return (
    <>
      <h1>Background Task Provider Example</h1>
      <pre
        dangerouslySetInnerHTML={{ __html: JSON.stringify(tasks).replaceAll("},", "},<br/>") }}
      ></pre>
      <button onClick={startExampleTask}>Start example task</button>
      <div style={{ flex: 1, flexDirection: "row", display: "flex", flexWrap: "wrap" }}>
        {tasks.map((task) => (
          <div
            key={task.id}
            style={{ border: "1px solid red", margin: "10px", padding: "10px", width: 300 }}
          >
            <h3>Task ID: {task.id}</h3>
            <p>Status: {getTaskStatusString(task.id)}</p>
            <p>Progress: {task.progress}%</p>
            <button onClick={() => cancelTask(task.id)}>Cancel</button>
            <button onClick={() => pauseTask(task.id)}>Pause</button>
            <button onClick={() => resumeTask(task.id)}>Resume</button>
          </div>
        ))}
      </div>
    </>
  );
}

export default App;
