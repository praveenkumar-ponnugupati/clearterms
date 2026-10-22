// Vercel function for every API route (vercel.json sends /api/*, /health and /config here).
// The page itself (index.html and its scripts) is served by Vercel as static files.
const { createApp } = require('../app');

const app = createApp(process.env);

module.exports = async (req, res) => {
  try {
    if (!(await app.handle(req, res))) app.send(res, 404, { error: 'Page not found.' });
  } catch (error) {
    console.error('Unexpected error:', error.message);
    if (!res.headersSent) app.send(res, 500, { error: 'Something went wrong. Please try again.' });
  }
};
