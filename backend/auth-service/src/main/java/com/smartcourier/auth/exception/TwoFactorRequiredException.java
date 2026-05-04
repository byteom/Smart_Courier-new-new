package com.smartcourier.auth.exception;

public class TwoFactorRequiredException extends RuntimeException {
    private final String email;

    public TwoFactorRequiredException(String email) {
        super("Two-factor authentication required");
        this.email = email;
    }

    public String getEmail() {
        return email;
    }
}
