<?php
/**
 * Email Service - Handles sending emails
 * Made optional to allow registration without email configuration.
 * Uses Config class for SMTP credentials and app URL.
 */

require_once __DIR__ . '/config.php';

class EmailService {
    private $mailer = null;
    private $available = false;
    private $config;

    public function __construct() {
        $this->config = Config::getInstance();
        
        // Try to load PHPMailer if available
        $autoloadPath = __DIR__ . '/../vendor/autoload.php';
        
        if (file_exists($autoloadPath)) {
            try {
                require_once $autoloadPath;
                if (class_exists('PHPMailer\PHPMailer\PHPMailer')) {
                    $this->mailer = new \PHPMailer\PHPMailer\PHPMailer(true);
                    $this->configureMailer();
                    $this->available = true;
                }
            } catch (Exception $e) {
                error_log("PHPMailer init failed: " . $e->getMessage());
                $this->available = false;
            }
        }
    }

    private function configureMailer() {
        if (!$this->mailer) return;
        
        try {
            $smtp = $this->config->getSmtpConfig();
            
            $this->mailer->isSMTP();
            $this->mailer->Host       = $smtp['host'];
            $this->mailer->SMTPAuth   = true;
            $this->mailer->Username   = $smtp['username'];
            $this->mailer->Password   = $smtp['password'];
            $this->mailer->SMTPSecure = $smtp['secure'];
            $this->mailer->Port       = $smtp['port'];
        } catch (Exception $e) {
            error_log("Mailer config error: " . $e->getMessage());
        }
    }

    public function sendPasswordResetEmail($to, $token) {
        error_log("Password reset requested for: $to");
        
        if (!$this->available || !$this->mailer) {
            error_log("Email service not configured - skipping password reset email to: $to");
            return true;
        }
        
        try {
            $smtp = $this->config->getSmtpConfig();
            $appUrl = $this->config->getAppUrl();
            $resetUrl = $appUrl . '/pages/reset-password.html?token=' . urlencode($token);
            
            $this->mailer->clearAddresses();
            $this->mailer->setFrom($smtp['from_address'], $smtp['from_name']);
            $this->mailer->addAddress($to);
            $this->mailer->isHTML(true);
            $this->mailer->Subject = 'Password Reset Request - ' . $smtp['from_name'];
            $this->mailer->Body = 'Click <a href="' . htmlspecialchars($resetUrl) . '">here</a> to reset your password.';
            $this->mailer->send();
            return true;
        } catch (Exception $e) {
            error_log("Failed to send password reset email: " . $e->getMessage());
            return true;
        }
    }

    public function sendVerificationEmail($to, $token) {
        error_log("Verification email requested for: $to");
        
        if (!$this->available || !$this->mailer) {
            error_log("Email service not configured - skipping verification email to: $to");
            return true;
        }
        
        try {
            $smtp = $this->config->getSmtpConfig();
            $appUrl = $this->config->getAppUrl();
            $verifyUrl = $appUrl . '/pages/verify-email.html?token=' . urlencode($token);
            
            $this->mailer->clearAddresses();
            $this->mailer->setFrom($smtp['from_address'], $smtp['from_name']);
            $this->mailer->addAddress($to);
            $this->mailer->isHTML(true);
            $this->mailer->Subject = 'Verify Your Email - ' . $smtp['from_name'];
            $this->mailer->Body = 'Click <a href="' . htmlspecialchars($verifyUrl) . '">here</a> to verify your email.';
            $this->mailer->send();
            return true;
        } catch (Exception $e) {
            error_log("Failed to send verification email: " . $e->getMessage());
            return true;
        }
    }
}
?>