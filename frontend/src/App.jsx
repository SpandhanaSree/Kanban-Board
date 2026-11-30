
import { useEffect, useState } from "react";
import "./App.css";

const API = "https://kanban-board-api-3vlq.onrender.com/api/tasks";

const columns = [
  { status: "TODO", title: "To Do" },
  { status: "IN_PROGRESS", title: "In Progress" },
  { status: "DONE", title: "Done" },
];

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [movingIds, setMovingIds] = useState([]);

  // Fetch tasks
  const fetchTasks = async () => {
    try {
      const response = await fetch(API);

      if (!response.ok) {
        throw new Error("Failed to fetch tasks");
      }

      const data = await response.json();
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Create task
  const addTask = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      setError("Please enter a task title");
      return;
    }

    try {
      const response = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to create task");
      }

      setTasks((previous) => [...previous, data]);
      setTitle("");
      setError("");
    } catch (err) {
      setError(err.message);
    }
  };

  // Move task with optimistic update and rollback
  const moveTask = async (task, newStatus) => {
    if (movingIds.includes(task.id)) return;

    const previousTasks = tasks;

    const optimisticTasks = tasks.map((item) =>
      item.id === task.id
        ? { ...item, status: newStatus }
        : item
    );

    setTasks(optimisticTasks);
    setMovingIds((previous) => [...previous, task.id]);
    setError("");

    try {
      const response = await fetch(
        `${API}/${task.id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to move task");
      }

      setTasks((previous) =>
        previous.map((item) =>
          item.id === task.id ? data : item
        )
      );
    } catch (err) {
      setTasks(previousTasks);
      setError(err.message);
    } finally {
      setMovingIds((previous) =>
        previous.filter((id) => id !== task.id)
      );
    }
  };

  const getMoves = (status) => {
    const moves = {
      TODO: ["IN_PROGRESS"],
      IN_PROGRESS: ["TODO", "DONE"],
      DONE: ["IN_PROGRESS"],
    };

    return moves[status] || [];
  };

  if (loading) {
    return <div className="loading">Loading tasks...</div>;
  }

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>TaskFlow</h1>
          <p>Manage your tasks. Track your progress.</p>
        </div>

        <span className="board-label">KANBAN BOARD</span>
      </header>

      <form className="task-form" onSubmit={addTask}>
        <input
          type="text"
          placeholder="What needs to be done?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <button type="submit">+ Add Task</button>
      </form>

      {error && (
        <div className="error-banner">
          <span>{error}</span>
          <button onClick={() => setError("")}>×</button>
        </div>
      )}

      <main className="board">
        {columns.map((column) => {
          const columnTasks = tasks.filter(
            (task) => task.status === column.status
          );

          return (
            <section
              className="column"
              key={column.status}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();

                const taskId = Number(
                  e.dataTransfer.getData("taskId")
                );

                const draggedTask = tasks.find(
                  (task) => task.id === taskId
                );

                if (
                  draggedTask &&
                  getMoves(draggedTask.status).includes(column.status)
                ) {
                  moveTask(draggedTask, column.status);
                }
              }}
            >
              <div className="column-header">
                <h2>{column.title}</h2>
                <span>{columnTasks.length}</span>
              </div>

              <div className="task-list">
                {columnTasks.map((task) => (
                  <article
                    className="task-card"
                    key={task.id}
                    draggable={!movingIds.includes(task.id)}
                    onDragStart={(e) => {
                      e.dataTransfer.setData(
                        "taskId",
                        String(task.id)
                      );
                    }}
                  >
                    <h3>{task.title}</h3>

                   <small>
  Updated:{" "}
  {new Date(task.updatedAt).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })}
</small>

                    <div className="card-actions">
                      {getMoves(task.status).map((move) => (
                        <button
                          key={move}
                          disabled={movingIds.includes(task.id)}
                          onClick={() => moveTask(task, move)}
                        >
                          {move === "IN_PROGRESS"
                            ? "Start"
                            : move === "DONE"
                            ? "Complete"
                            : "Move Back"}
                        </button>
                      ))}
                    </div>
                  </article>
                ))}

                {columnTasks.length === 0 && (
                  <p className="empty">No tasks here yet</p>
                )}
              </div>
            </section>
          );
        })}
      </main>
    </div>
  );
}

export default App;
