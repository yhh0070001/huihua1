import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
  },
});

export const sendVerificationEmail = async (to: string, token: string): Promise<void> => {
  const verifyUrl = `${process.env.CLIENT_URL}/verify-email/${token}`;
  await transporter.sendMail({
    from: `"CloudDisk" <${process.env.SMTP_USER}>`,
    to,
    subject: '验证您的邮箱 - CloudDisk',
    html: `
      <h2>欢迎注册 CloudDisk</h2>
      <p>请点击以下链接验证您的邮箱：</p>
      <a href="${verifyUrl}" style="background:#1677ff;color:white;padding:10px 20px;text-decoration:none;border-radius:4px;">验证邮箱</a>
      <p>链接有效期 24 小时。</p>
    `,
  });
};

export const sendPasswordResetEmail = async (to: string, token: string): Promise<void> => {
  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${token}`;
  await transporter.sendMail({
    from: `"CloudDisk" <${process.env.SMTP_USER}>`,
    to,
    subject: '重置密码 - CloudDisk',
    html: `
      <h2>重置您的密码</h2>
      <p>请点击以下链接重置密码：</p>
      <a href="${resetUrl}" style="background:#1677ff;color:white;padding:10px 20px;text-decoration:none;border-radius:4px;">重置密码</a>
      <p>链接有效期 1 小时。</p>
    `,
  });
};
