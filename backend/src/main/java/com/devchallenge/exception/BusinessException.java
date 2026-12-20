package com.devchallenge.exception;

public class BusinessException extends RuntimeException {

    private final int status;

    public BusinessException(int status, String message) {
        super(message);
        this.status = status;
    }

    public int getStatus() {
        return status;
    }

    public static BusinessException badRequest(String m) { return new BusinessException(400, m); }
    public static BusinessException forbidden(String m) { return new BusinessException(403, m); }
    public static BusinessException notFound(String m) { return new BusinessException(404, m); }
    public static BusinessException conflict(String m) { return new BusinessException(409, m); }
}
