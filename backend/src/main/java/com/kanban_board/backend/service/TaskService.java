
package com.kanban_board.backend.service;

import jakarta.annotation.PostConstruct;
import com.kanban_board.backend.model.Task;
import com.kanban_board.backend.model.TaskStatus;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class TaskService {

    private final List<Task> tasks = new ArrayList<>();

    private Long nextId = 1L;

    private static final int WIP_LIMIT = 3;

    // Allowed status transitions
    private final Map<TaskStatus, Set<TaskStatus>> allowedMoves = Map.of(
            TaskStatus.TODO, Set.of(TaskStatus.IN_PROGRESS),
            TaskStatus.IN_PROGRESS, Set.of(TaskStatus.TODO, TaskStatus.DONE),
            TaskStatus.DONE, Set.of(TaskStatus.IN_PROGRESS)
    );

    // Add sample tasks when the application starts
    @PostConstruct
    public void loadSampleTasks() {

        tasks.add(new Task(
                nextId++,
                "Complete Java OOP revision",
                TaskStatus.TODO
        ));

        tasks.add(new Task(
                nextId++,
                "Practice React hooks",
                TaskStatus.TODO
        ));

        tasks.add(new Task(
                nextId++,
                "Build a portfolio website",
                TaskStatus.IN_PROGRESS
        ));

        tasks.add(new Task(
                nextId++,
                "Set up GitHub repository",
                TaskStatus.DONE
        ));
    }

    // Get all tasks
    public List<Task> getAllTasks() {
        return new ArrayList<>(tasks);
    }

    // Create a new task
    public Task createTask(String title) {

        if (title == null || title.trim().isEmpty()) {
            throw new IllegalArgumentException("Title cannot be blank");
        }

        Task task = new Task(
                nextId++,
                title.trim(),
                TaskStatus.TODO
        );

        tasks.add(task);

        return task;
    }

    // Update task status
    public Task updateStatus(Long id, TaskStatus newStatus) {

        Task task = tasks.stream()
                .filter(t -> t.getId().equals(id))
                .findFirst()
                .orElseThrow(() ->
                        new NoSuchElementException("Task not found")
                );

        if (newStatus == null) {
            throw new IllegalArgumentException("Unknown status");
        }

        TaskStatus currentStatus = task.getStatus();

        // Check allowed transitions using the map
        if (!allowedMoves.get(currentStatus).contains(newStatus)) {
            throw new IllegalStateException(
                    "Cannot move from " + currentStatus + " to " + newStatus
            );
        }

        // Check WIP limit
        if (newStatus == TaskStatus.IN_PROGRESS) {

            long count = tasks.stream()
                    .filter(t -> t.getStatus() == TaskStatus.IN_PROGRESS)
                    .count();

            if (count >= WIP_LIMIT) {
                throw new WipLimitException("WIP limit of 3 reached");
            }
        }

        task.setStatus(newStatus);

        return task;
    }
}
