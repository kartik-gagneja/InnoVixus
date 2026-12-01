// Koi route match na hone par API ka standard 404 response bhejta hai.
export function notFound(req, res) {
  res.status(404).json({ message: "The requested resource was not found." });
}

// Validation, duplicate, upload aur unexpected errors ko consistent HTTP/JSON responses mein map karta hai.
export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.status && error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ message: error.message, errors: error.details });
  }
  if (error.name === "ValidationError") {
    return res.status(400).json({ message: "Please check the submitted information.", errors: Object.values(error.errors).map((item) => item.message) });
  }
  if (error.name === "CastError") return res.status(400).json({ message: "The requested item is invalid." });
  if (error.code === 11000) return res.status(409).json({ message: "An item with that name or email already exists." });
  if (error.name === "MulterError") return res.status(400).json({ message: error.message });
  console.error(error);
  return res.status(500).json({ message: "Something went wrong. Please try again later." });
}
