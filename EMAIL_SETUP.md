# Email Setup Guide for PlanMate

To enable email notifications in PlanMate, you need to set up EmailJS. Follow these steps:

## 1. Create EmailJS Account

1. Go to [EmailJS.com](https://www.emailjs.com/)
2. Sign up for a free account
3. Verify your email address

## 2. Create Email Service

1. In your EmailJS dashboard, go to "Email Services"
2. Click "Add New Service"
3. Choose your email provider (Gmail, Outlook, etc.)
4. Follow the setup instructions for your provider
5. Note down your **Service ID**

## 3. Create Email Template

1. Go to "Email Templates" in your dashboard
2. Click "Create New Template"
3. Use this template:

```
Subject: {{subject}}

Hello!

{{message}}

Best regards,
PlanMate
```

4. Note down your **Template ID**

## 4. Get Public Key

1. Go to "Account" in your dashboard
2. Find your **Public Key** in the API Keys section

## 5. Update PlanMate Configuration

Open `script.js` and replace these placeholders:

```javascript
// Line 381: Replace YOUR_PUBLIC_KEY
emailjs.init("YOUR_PUBLIC_KEY");

// Line 450: Replace YOUR_SERVICE_ID
'YOUR_SERVICE_ID',

// Line 451: Replace YOUR_TEMPLATE_ID
'YOUR_TEMPLATE_ID',
```

## 6. Test the Setup

1. Open PlanMate in your browser
2. Enter your email address in the Email Settings section
3. Click "Save Email"
4. Click "Test Email" to send a test email
5. Check your inbox for the test email

## Features

- **Daily Reminders**: Automatically sends email reminders for today's tasks
- **Manual Testing**: Use "Test Email" button to send immediate reminders
- **Settings Persistence**: Email settings are saved in your browser
- **Smart Scheduling**: Only sends one reminder per day to avoid spam

## Troubleshooting

- Make sure your email service is properly configured in EmailJS
- Check that your template uses the correct variable names
- Verify your public key is correct
- Check browser console for any error messages

## Free Tier Limits

EmailJS free tier includes:
- 200 emails per month
- 2 email services
- 2 email templates

This should be sufficient for personal use!
