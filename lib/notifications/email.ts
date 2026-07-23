import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
})

interface SendReminderEmailOptions {
  to: string
  eventTitle: string
  eventDate: Date
  minutesBefore: number
}

export async function sendReminderEmail({
  to,
  eventTitle,
  eventDate,
  minutesBefore,
}: SendReminderEmailOptions) {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.error('[Email] SMTP credentials not configured.')
    return { success: false, error: 'Email service is not configured. Please add SMTP credentials to .env.local' }
  }

  const formattedDate = eventDate.toLocaleString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Event Reminder</title>
</head>
<body style="margin:0;padding:0;background:#0f0f23;font-family:'Inter',Arial,sans-serif;">
  <div style="max-width:560px;margin:40px auto;background:#1a1a2e;border-radius:16px;overflow:hidden;border:1px solid rgba(99,102,241,0.2);">
    <!-- Header -->
    <div style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:32px 40px;text-align:center;">
      <div style="font-size:32px;margin-bottom:8px;">⏰</div>
      <h1 style="color:#fff;margin:0;font-size:22px;font-weight:700;letter-spacing:-0.5px;">Event Reminder</h1>
      <p style="color:rgba(255,255,255,0.8);margin:8px 0 0;font-size:14px;">EventReminder by your app</p>
    </div>
    <!-- Content -->
    <div style="padding:40px;">
      <p style="color:#a0a0c0;font-size:15px;margin:0 0 24px;">
        Hey! Your event <strong>${eventTitle}</strong> starts in <strong style="color:#f59e0b;">${minutesBefore} minute${minutesBefore !== 1 ? 's' : ''}</strong>.
      </p>
      <div style="background:rgba(99,102,241,0.08);border:1px solid rgba(99,102,241,0.2);border-radius:12px;padding:24px;margin-bottom:24px;">
        <h2 style="color:#e2e2f0;margin:0 0 12px;font-size:20px;font-weight:700;">${eventTitle}</h2>
        <div style="display:flex;align-items:center;gap:8px;">
          <span style="color:#6366f1;font-size:16px;">📅</span>
          <span style="color:#a0a0c0;font-size:14px;">${formattedDate}</span>
        </div>
      </div>
      <p style="color:#606080;font-size:13px;margin:24px 0 0;text-align:center;">
        This reminder was sent to your account email. Don't want these? Manage your notification settings in the app.
      </p>
    </div>
    <!-- Footer -->
    <div style="padding:20px 40px;border-top:1px solid rgba(255,255,255,0.05);text-align:center;">
      <p style="color:#404060;font-size:12px;margin:0;">EventReminder &mdash; Stay on top of what matters</p>
    </div>
  </div>
</body>
</html>
  `.trim()

  try {
    const result = await transporter.sendMail({
      from: process.env.SMTP_FROM_EMAIL || '"EventReminder" <noreply@eventreminder.app>',
      to,
      subject: `⏰ Reminder: "${eventTitle}" in ${minutesBefore} min`,
      html,
    })
    return { success: true, data: result }
  } catch (error: any) {
    console.error('[Email] Failed to send reminder:', error)
    return { success: false, error: error.message || 'Failed to send email' }
  }
}

export async function sendTestEmail(to: string) {
  return sendReminderEmail({
    to,
    eventTitle: 'Test Event',
    eventDate: new Date(Date.now() + 5 * 60 * 1000),
    minutesBefore: 5,
  })
}

export async function sendGiftReadyEmail(to: string) {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.error('[Email] SMTP credentials not configured.')
    return { success: false, error: 'Email service is not configured. Please add SMTP credentials to .env.local' }
  }

  const html = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>Gift Ideas Ready!</title></head>
<body style="margin:0;padding:0;background:#0f0f23;font-family:'Inter',Arial,sans-serif;">
  <div style="max-width:560px;margin:40px auto;background:#1a1a2e;border-radius:16px;overflow:hidden;border:1px solid rgba(16,185,129,0.2);">
    <div style="background:linear-gradient(135deg,#10b981,#059669);padding:32px 40px;text-align:center;">
      <div style="font-size:32px;margin-bottom:8px;">🎁</div>
      <h1 style="color:#fff;margin:0;font-size:22px;font-weight:700;">Your Gift Ideas Are Ready!</h1>
    </div>
    <div style="padding:40px;">
      <p style="color:#a0a0c0;font-size:15px;">Your personalized gift recommendations have been generated. Head back to the app to view them!</p>
    </div>
  </div>
</body>
</html>
  `.trim()

  try {
    const result = await transporter.sendMail({
      from: process.env.SMTP_FROM_EMAIL || '"EventReminder" <noreply@eventreminder.app>',
      to,
      subject: '🎁 Your gift ideas are ready!',
      html,
    })
    return { success: true, data: result }
  } catch (error: any) {
    console.error('[Email] Failed to send gift ready email:', error)
    return { success: false, error: error.message || 'Failed to send email' }
  }
}

export async function sendPasswordResetEmail(to: string, resetLink: string) {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.error('[Email] SMTP credentials not configured.')
    return { success: false, error: 'Email service is not configured.' }
  }

  const html = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>Reset Your Password</title></head>
<body style="margin:0;padding:0;background:#0f0f23;font-family:'Inter',Arial,sans-serif;">
  <div style="max-width:560px;margin:40px auto;background:#1a1a2e;border-radius:16px;overflow:hidden;border:1px solid rgba(239,68,68,0.2);">
    <div style="background:linear-gradient(135deg,#ef4444,#b91c1c);padding:32px 40px;text-align:center;">
      <div style="font-size:32px;margin-bottom:8px;">🔒</div>
      <h1 style="color:#fff;margin:0;font-size:22px;font-weight:700;">Password Reset Request</h1>
    </div>
    <div style="padding:40px;text-align:center;">
      <p style="color:#a0a0c0;font-size:15px;margin-bottom:24px;">We received a request to reset your password. Click the button below to choose a new password.</p>
      <a href="\${resetLink}" style="display:inline-block;background:#ef4444;color:#fff;text-decoration:none;padding:12px 24px;border-radius:8px;font-weight:600;font-size:15px;">Reset Password</a>
      <p style="color:#606080;font-size:13px;margin-top:24px;">If you didn't request this, you can safely ignore this email. This link will expire in 1 hour.</p>
    </div>
  </div>
</body>
</html>
  `.trim()

  try {
    const result = await transporter.sendMail({
      from: process.env.SMTP_FROM_EMAIL || '"EventReminder" <noreply@eventreminder.app>',
      to,
      subject: '🔒 Reset your password',
      html,
    })
    return { success: true, data: result }
  } catch (error: any) {
    console.error('[Email] Failed to send password reset email:', error)
    return { success: false, error: error.message || 'Failed to send email' }
  }
}
