// controllers/emailController.js
// Controller handles the request/response cycle
// It calls the service and formats what goes back to the client
// Think of it as the "manager" between routes and services

import sendEmail from "../services/emailService.js";

/**
 * Handles POST /send-email requests
 * By the time this runs, middleware has already validated the body
 */
const sendEmailController = async (req, res) => {
  const { firstName, lastName, emailAddress, message } = req.body;

  try {
    const to = "muhammadfurqan3624515@gmail.com";
    const subject = `New Portfolio Message from ${firstName} ${lastName}`;
    const formattedMessage = `You have a new message from your portfolio website!\n\nName: ${firstName} ${lastName}\nEmail: ${emailAddress}\n\nMessage:\n${message}`;

    // Delegate the actual sending to the service layer
    const data = await sendEmail(to, subject, formattedMessage);

    // Success — return 200 with the email ID from Resend
    return res.status(200).json({
      success: true,
      message: "Email sent successfully!",
      emailId: data.id,
    });

  } catch (error) {
    // Log the full error on the server for debugging
    console.error("[EmailController] Error sending email:", error.message);

    // Return a clean error to the client (don't expose internal details)
    return res.status(500).json({
      success: false,
      error: "Failed to send email. Please check your API key and try again.",
    });
  }
};

export default sendEmailController;
