
package com.kanban_board.backend.controller;

import com.kanban_board.backend.model.Task;
import com.kanban_board.backend.model.TaskStatus;
import com.kanban_board.backend.service.TaskService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "https://kanban-board-one-snowy.vercel.app"
})
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    // GET all tasks
    @GetMapping
    public List<Task> getAllTasks() {
        return taskService.getAllTasks();
    }

    // POST create task
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Task createTask(@RequestBody CreateTaskRequest request) {
        return taskService.createTask(request.title());
    }

    // PATCH update status
    @PatchMapping("/{id}/status")
    public Task updateStatus(
            @PathVariable Long id,
            @RequestBody UpdateStatusRequest request
    ) {
        return taskService.updateStatus(id, request.status());
    }

    public record CreateTaskRequest(String title) {}

    public record UpdateStatusRequest(TaskStatus status) {}
}
