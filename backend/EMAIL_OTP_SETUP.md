# Startup SetuAI - Email OTP Password Recovery

Password recovery uses Gmail SMTP. Add these settings to your existing `backend/.env` file. Do not commit this file or share the App Password.

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USERNAME=your-gmail-address@gmail.com
SMTP_PASSWORD=your-16-character-gmail-app-password
SMTP_FROM_EMAIL=your-gmail-address@gmail.com
```

## Create a Gmail App Password

1. Sign in to the Gmail account that will send password-reset emails.
2. Enable 2-Step Verification in the Google Account security settings.
3. Open Google Account > Security > App passwords.
4. Create an app password and copy the generated 16-character value.
5. Put that value in `SMTP_PASSWORD` in `backend/.env`. Do not use your normal Gmail password.

## Start the application

1. Save `backend/.env`.
2. Stop and restart the FastAPI backend.
3. The password-reset OTP table is created automatically when the backend starts.
4. Open the login page and select **Forgot password?**.

A 6-digit code is sent to the registered email address. It expires after 5 minutes and allows up to 5 verification attempts. Requests are limited to one code per email every 60 seconds.

If Gmail delivery fails, check the App Password and SMTP settings. Keep all credentials private.
