package com.kanban_board.backend.service;

public class WipLimitException extends RuntimeException {

    public WipLimitException(String message) {
        super(message);
    }
}
