// src/helpers/mail.helper.ts
import * as nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
    service: 'gmail',
    // host: process.env.MAIL_HOST,
    // port: Number(process.env.MAIL_PORT),
    // secure: true,
    auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
    },
});

//your business domain mail
const defaultFooter = `
<hr>
<p style="font-size:12px;color:#666">
  This is an automated email, please do not reply.<br>
  For assistance, contact us at 
  <a href="mailto:support@yourdomain.com">support@yourdomain.com</a>.
</p>
`;

export function sendMailHelper(
    to: string,
    subject: string,
    html: string,
): Promise<void> {
    const mailOptions = {
        from: `"Your App" <${process.env.MAIL_USER}>`,
        to,
        subject,
        html: `${html}${defaultFooter}`,
    };
    return transporter
        .sendMail(mailOptions)
        .then(() => undefined)
        .catch((err) => {
            console.error('Mail error:', err);
        });
}
