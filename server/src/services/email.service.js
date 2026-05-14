import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

const baseTemplate = (content) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Inter', sans-serif; background: #0f0f1a; color: #e2e8f0; }
    .container { max-width: 600px; margin: 0 auto; }
    .header { background: linear-gradient(135deg, #6366f1, #8b5cf6, #06b6d4); padding: 40px 40px 30px; border-radius: 16px 16px 0 0; text-align: center; }
    .logo { font-size: 28px; font-weight: 800; color: white; letter-spacing: -0.5px; }
    .logo span { color: #fbbf24; }
    .body { background: #1a1a2e; padding: 40px; }
    .body h2 { font-size: 22px; font-weight: 700; color: #f8fafc; margin-bottom: 16px; }
    .body p { color: #94a3b8; line-height: 1.6; margin-bottom: 16px; }
    .btn { display: inline-block; background: linear-gradient(135deg, #6366f1, #8b5cf6); color: white; text-decoration: none; padding: 14px 32px; border-radius: 10px; font-weight: 600; font-size: 15px; margin: 8px 0; }
    .card { background: #16213e; border: 1px solid #2d3748; border-radius: 12px; padding: 20px; margin: 20px 0; }
    .card-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #2d3748; }
    .card-row:last-child { border-bottom: none; }
    .label { color: #64748b; font-size: 13px; }
    .value { color: #f8fafc; font-weight: 600; font-size: 14px; }
    .footer { background: #0f0f1a; padding: 24px 40px; border-radius: 0 0 16px 16px; text-align: center; }
    .footer p { color: #475569; font-size: 12px; line-height: 1.8; }
    .divider { height: 1px; background: #2d3748; margin: 20px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo">Stay<span>vynix</span> ✦</div>
    </div>
    <div class="body">
      ${content}
    </div>
    <div class="footer">
      <p>© ${new Date().getFullYear()} Stayvynix. All rights reserved.</p>
      <p>You're receiving this because you have an account at stayvynix.com</p>
    </div>
  </div>
</body>
</html>
`;

export const sendEmail = async ({ to, subject, html }) => {
  const mailOptions = {
    from: `"${process.env.EMAIL_FROM_NAME}" <${process.env.EMAIL_FROM}>`,
    to,
    subject,
    html,
  };
  return await transporter.sendMail(mailOptions);
};

export const sendVerificationEmail = async (user, token) => {
  const url = `${process.env.CLIENT_URL}/verify-email/${token}`;
  const html = baseTemplate(`
    <h2>Verify your email address 🎉</h2>
    <p>Hi <strong>${user.name}</strong>,</p>
    <p>Welcome to Stayvynix! Please verify your email address to get started.</p>
    <p style="text-align:center; margin: 28px 0;">
      <a href="${url}" class="btn">Verify Email Address</a>
    </p>
    <p>This link expires in 24 hours. If you didn't create an account, ignore this email.</p>
  `);
  return sendEmail({ to: user.email, subject: 'Verify your Stayvynix account', html });
};

export const sendPasswordResetEmail = async (user, token) => {
  const url = `${process.env.CLIENT_URL}/reset-password/${token}`;
  const html = baseTemplate(`
    <h2>Reset your password 🔐</h2>
    <p>Hi <strong>${user.name}</strong>,</p>
    <p>We received a request to reset your Stayvynix password. Click the button below to continue.</p>
    <p style="text-align:center; margin: 28px 0;">
      <a href="${url}" class="btn">Reset Password</a>
    </p>
    <p>This link expires in <strong>10 minutes</strong>. If you didn't request a reset, you can safely ignore this email.</p>
  `);
  return sendEmail({ to: user.email, subject: 'Reset your Stayvynix password', html });
};

export const sendBookingConfirmationEmail = async (booking, user, property) => {
  const checkIn = new Date(booking.checkIn).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const checkOut = new Date(booking.checkOut).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const html = baseTemplate(`
    <h2>Booking Confirmed! 🎊</h2>
    <p>Hi <strong>${user.name}</strong>,</p>
    <p>Your stay at <strong>${property.title}</strong> is confirmed. Here are your details:</p>
    <div class="card">
      <div class="card-row">
        <span class="label">Confirmation Code</span>
        <span class="value" style="color:#6366f1;">${booking.confirmationCode}</span>
      </div>
      <div class="card-row">
        <span class="label">Property</span>
        <span class="value">${property.title}</span>
      </div>
      <div class="card-row">
        <span class="label">Check-in</span>
        <span class="value">${checkIn}</span>
      </div>
      <div class="card-row">
        <span class="label">Check-out</span>
        <span class="value">${checkOut}</span>
      </div>
      <div class="card-row">
        <span class="label">Total Paid</span>
        <span class="value" style="color:#10b981;">$${booking.pricing.totalPrice.toFixed(2)}</span>
      </div>
    </div>
    <p style="text-align:center; margin: 28px 0;">
      <a href="${process.env.CLIENT_URL}/trips" class="btn">View Booking</a>
    </p>
  `);
  return sendEmail({ to: user.email, subject: `Booking Confirmed — ${property.title}`, html });
};
