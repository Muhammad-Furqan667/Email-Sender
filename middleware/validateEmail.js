// middleware/validateEmail.js
// Validates the incoming request body before it reaches the controller
// Acts as a gatekeeper — rejects bad requests early

const validateEmailRequest = (req, res, next) => {
  const { firstName, lastName, emailAddress, message } = req.body;

  // Check if all required fields are present and non-empty
  if (!firstName || !lastName || !emailAddress || !message) {
    return res.status(400).json({
      success: false,
      error: "All fields are required: 'firstName', 'lastName', 'emailAddress', and 'message'.",
    });
  }

  // Basic email format check using a regex pattern
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(emailAddress)) {
    return res.status(400).json({
      success: false,
      error: "Invalid email address format.",
    });
  }

  // Trim whitespace from fields to prevent empty-string tricks
  req.body.firstName    = firstName.trim();
  req.body.lastName     = lastName.trim();
  req.body.emailAddress = emailAddress.trim();
  req.body.message      = message.trim();

  // All good — pass control to the next middleware or controller
  next();
};

export default validateEmailRequest;
