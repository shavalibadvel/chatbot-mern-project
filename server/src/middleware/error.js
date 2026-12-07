const DUPLICATE_MESSAGES = {
  email: "Email is already registered",
  username: "Username is already taken",
};

// Sets the message to send if this route fails unexpectedly (status 500).
const failWith = (message) => (req, res, next) => {
  req.failureMessage = message;
  next();
};

const notFound = (req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
};

// Express recognises error middleware by its four arguments.
const errorHandler = (err, req, res, next) => {
  let status = err.status || err.statusCode || 500;
  let { message } = err;

  if (err.code === 11000) {
    status = 409;
    message = DUPLICATE_MESSAGES[Object.keys(err.keyPattern || {})[0]] || "Duplicate value";
  } else if (err.name === "ValidationError") {
    status = 400;
    message = Object.values(err.errors)[0].message;
  } else if (err.type === "entity.parse.failed") {
    message = "Invalid JSON body";
  }

  if (status >= 500) {
    console.error(err);
    message = req.failureMessage || "Internal server error";
  }

  res.status(status).json({ success: false, message });
};

module.exports = { failWith, notFound, errorHandler };
