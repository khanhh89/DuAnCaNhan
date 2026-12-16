package com.repairhub.backend.common;

public class DomainException extends RuntimeException {
    public final int status;

    public DomainException(int status, String message) {
        super(message);
        this.status = status;
    }

    public static DomainException notFound(String what) {
        return new DomainException(404, what + " not found");
    }

    public static DomainException bad(String message) {
        return new DomainException(400, message);
    }

    public static DomainException forbidden(String message) {
        return new DomainException(403, message);
    }

    public static DomainException unauthorized(String message) {
        return new DomainException(401, message);
    }

    public static DomainException conflict(String message) {
        return new DomainException(409, message);
    }
}
