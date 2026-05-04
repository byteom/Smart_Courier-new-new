package com.smartcourier.auth.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String fromEmail;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendOtpEmail(String to, String otp) {
        sendOtpEmail(to, otp, OtpType.SIGNUP);
    }

    public void sendOtpEmail(String to, String otp, OtpType type) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromEmail);
        message.setTo(to);

        switch (type) {
            case FORGOT_PASSWORD -> {
                message.setSubject("SmartCourier - Password Reset OTP");
                message.setText(String.format(
                    "Hello,\n\nYou requested to reset your password.\n\n" +
                    "Your password reset code is: %s\n\n" +
                    "This code is valid for 5 minutes. Do not share it with anyone.\n\n" +
                    "If you did not request a password reset, please ignore this email and ensure your account is secure.\n\n" +
                    "Best regards,\nSmartCourier Team",
                    otp
                ));
            }
            case CHANGE_PASSWORD -> {
                message.setSubject("SmartCourier - Change Password OTP");
                message.setText(String.format(
                    "Hello,\n\nYou requested to change your password.\n\n" +
                    "Your verification code is: %s\n\n" +
                    "This code is valid for 5 minutes. Do not share it with anyone.\n\n" +
                    "If you did not request this change, please contact support immediately.\n\n" +
                    "Best regards,\nSmartCourier Team",
                    otp
                ));
            }
            case LOGIN -> {
                message.setSubject("SmartCourier - Login Verification Code");
                message.setText(String.format(
                    "Hello,\n\nYour login verification code is: %s\n\n" +
                    "This code is valid for 5 minutes. Do not share it with anyone.\n\n" +
                    "If you did not attempt to log in, please secure your account immediately.\n\n" +
                    "Best regards,\nSmartCourier Team",
                    otp
                ));
            }
            default -> {
                message.setSubject("SmartCourier - Your Verification Code");
                message.setText(String.format(
                    "Hello,\n\nYour SmartCourier verification code is: %s\n\n" +
                    "This code is valid for 5 minutes. Do not share it with anyone.\n\n" +
                    "If you did not request this code, please ignore this email.\n\n" +
                    "Best regards,\nSmartCourier Team",
                    otp
                ));
            }
        }

        mailSender.send(message);
    }

    public enum OtpType {
        SIGNUP, LOGIN, FORGOT_PASSWORD, CHANGE_PASSWORD
    }
}
