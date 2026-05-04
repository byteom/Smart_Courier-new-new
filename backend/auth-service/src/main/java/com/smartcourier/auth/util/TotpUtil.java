package com.smartcourier.auth.util;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.time.Instant;

@Component
public class TotpUtil {

    @Value("${totp.secret}")
    private String secretKey;

    private static final long TIME_WINDOW = 300; // 5 minutes
    private static final int OTP_LENGTH = 6;

    public String generateOtp(String email) {
        try {
            long timeWindow = Instant.now().getEpochSecond() / TIME_WINDOW;
            String key = secretKey + email;
            String message = String.valueOf(timeWindow);

            Mac mac = Mac.getInstance("HmacSHA256");
            SecretKeySpec keySpec = new SecretKeySpec(key.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            mac.init(keySpec);

            byte[] hash = mac.doFinal(message.getBytes(StandardCharsets.UTF_8));

            // Dynamic truncation (RFC 4226 style)
            int offset = hash[hash.length - 1] & 0x0F;
            int binary = ((hash[offset] & 0x7F) << 24)
                       | ((hash[offset + 1] & 0xFF) << 16)
                       | ((hash[offset + 2] & 0xFF) << 8)
                       | (hash[offset + 3] & 0xFF);

            int otp = binary % (int) Math.pow(10, OTP_LENGTH);
            return String.format("%0" + OTP_LENGTH + "d", otp);
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate OTP", e);
        }
    }

    public boolean verifyOtp(String email, String otp) {
        if (otp == null || !otp.matches("\\d{6}")) return false;
        return generateOtp(email).equals(otp);
    }
}
