// services/emailService.js
// This is the ONLY file that talks to Resend API
// Keeping API logic here means if you ever switch email providers,
// you only change this one file — nothing else

import { Resend } from "resend";
import dotenv from "dotenv";

dotenv.config();

// Initialize Resend client with your API key from .env
const resend = new Resend(process.env.RESEND_API_KEY);

/**
 * Sends an email via Resend API
 *
 * @param {string} to      - Recipient email address
 * @param {string} subject - Email subject line
 * @param {string} message - Plain text message body
 * @returns {Promise<object>} - Resend response data (includes email ID)
 */
const sendEmail = async (to, subject, message) => {
  // Resend's send method — returns { data, error }
  const { data, error } = await resend.emails.send({
    from: "Email Sender API <onboarding@resend.dev>", // Resend's test sender (works without domain)
    to,
    subject,
    text: message,   // plain text version
    html: `<p>${message.replace(/\n/g, "<br/>")}</p>`, // simple HTML version
  });

  // If Resend returns an error object, throw it so controller can catch it
  if (error) {
    throw new Error(error.message || "Resend API failed to send email.");
  }

  return data; // { id: "email_xxxx" }
};

export default sendEmail;
