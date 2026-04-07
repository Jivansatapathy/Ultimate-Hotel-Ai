import nodemailer from 'nodemailer';

export class NotificationService {
    private static transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER || 'badalsatapathy43@gmail.com',
            pass: process.env.EMAIL_PASS, // User will provide App Password
        },
    });

    static async sendEmail(to: string, subject: string, message: string) {
        console.log(`[NotificationService] 📧 Sending EMAIL via Gmail to ${to}: ${subject}`);

        if (!process.env.EMAIL_PASS) {
            console.warn(`[NotificationService] EMAIL_PASS not set. Email simulation active.`);
            console.log(`[SIMULATED EMAIL]: ${message.substring(0, 100)}...`);
            return true;
        }

        try {
            await this.transporter.sendMail({
                from: process.env.EMAIL_USER || 'badalsatapathy43@gmail.com',
                to,
                subject,
                text: message,
                html: `<div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
                        <h2 style="color: #1a1a1a;">${subject}</h2>
                        <div style="color: #444; line-height: 1.6; white-space: pre-wrap;">${message.replace(/\n/g, '<br />')}</div>
                        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
                        <footer style="font-size: 12px; color: #888;">Hotel Revenue AI - Luxury Concierge</footer>
                       </div>`,
            });
            return true;
        } catch (error: any) {
            console.error(`[NotificationService] Email Failed:`, error.message);
            return false;
        }
    }

    static async sendSMS(to: string, message: string) {
        console.log(`[NotificationService] 📱 SIMULATED SMS/WhatsApp to ${to}: ${message}`);
        return true;
    }
}
