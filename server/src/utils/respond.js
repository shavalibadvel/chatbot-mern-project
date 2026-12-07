// Every success response has the shape { success, data?, message }.
module.exports = function respond(res, status, message, data) {
  res.status(status).json({ success: true, data, message });
};
