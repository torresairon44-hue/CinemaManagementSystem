import nodemailer from 'nodemailer';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { name, email, subject, message } = await request.json();

    // Validate environment variables
    const emailHost = process.env.EMAIL_HOST;
    const emailPort = process.env.EMAIL_PORT;
    const emailUser = process.env.EMAIL_USER;
    const emailPass = process.env.EMAIL_PASS;

    if (!emailHost || !emailPort || !emailUser || !emailPass) {
      console.error('Missing email environment variables:', {
        emailHost: !!emailHost,
        emailPort: !!emailPort,
        emailUser: !!emailUser,
        emailPass: !!emailPass,
      });
      return NextResponse.json({ message: 'Server email configuration missing.' }, { status: 500 });
    }

    // Create a transporter using Nodemailer
    const transporter = nodemailer.createTransport({
      host: emailHost,
      port: Number(emailPort),
      secure: emailPort === '465', // true for 465, false for other ports
      auth: {
        user: emailUser,
        pass: emailPass,
      },
      tls: {
        rejectUnauthorized: false // This can be set to true in production if you have proper certificates
      }
    });

    // Email content
    const mailOptions = {
      from: emailUser, // Sender address
      to: 'torres.r.bsinfotech@gmail.com', // Recipient address
      subject: `New Contact Form Submission: ${subject}`,
      html: `
        <p>You have received a new message from your CinemaX contact form.</p>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Subject:</strong> ${subject}</p>
        <p><strong>Message:</strong><br>${message}</p>
      `,
    };

    await transporter.sendMail(mailOptions);

    return NextResponse.json({ message: 'Email sent successfully!' }, { status: 200 });
  } catch (error) {
    console.error('Error sending email:', error);
    return NextResponse.json({ message: 'Failed to send email.' }, { status: 500 });
  }
} 