package com.smartcourier.auth.util;

import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class RateLimiter {

    private static final int MAX_ATTEMPTS = 3;
    private static final long BLOCK_DURATION_SECONDS = 600; // 10 minutes

    private final Map<String, AttemptRecord> attempts = new ConcurrentHashMap<>();

    public boolean isAllowed(String email) {
        cleanUp();
        AttemptRecord record = attempts.get(email);
        if (record == null) return true;
        return !record.isBlocked();
    }

    public void recordFailure(String email) {
        AttemptRecord record = attempts.computeIfAbsent(email, k -> new AttemptRecord());
        record.attemptCount++;
        record.lastAttempt = Instant.now();
        if (record.attemptCount >= MAX_ATTEMPTS) {
            record.blockedUntil = Instant.now().plusSeconds(BLOCK_DURATION_SECONDS);
        }
    }

    public void reset(String email) {
        attempts.remove(email);
    }

    public long getRemainingBlockSeconds(String email) {
        AttemptRecord record = attempts.get(email);
        if (record == null || record.blockedUntil == null) return 0;
        long remaining = record.blockedUntil.getEpochSecond() - Instant.now().getEpochSecond();
        return Math.max(0, remaining);
    }

    private void cleanUp() {
        Instant now = Instant.now();
        attempts.entrySet().removeIf(e -> {
            AttemptRecord r = e.getValue();
            return r.blockedUntil != null && r.blockedUntil.isBefore(now);
        });
    }

    private static class AttemptRecord {
        int attemptCount = 0;
        Instant lastAttempt;
        Instant blockedUntil;

        boolean isBlocked() {
            return blockedUntil != null && blockedUntil.isAfter(Instant.now());
        }
    }
}
