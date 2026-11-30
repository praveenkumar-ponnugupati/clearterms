// Vercel function for every API route (vercel.json sends /api/*, /health and /config here).
// The page itself (index.html and its scripts) is served by Vercel as static files.
// Google Cloud access is keyless: see vercel-google-auth.js. It must be set up before createApp.
const { setupVercelGoogleAuth } = require('../vercel-google-auth');
const useRequestToken = setupVercelGoogleAuth(process.env);
const { createApp } = require('../app');

const app = createApp(process.env);

module.exports = async (req, res) => {
  try {
    if (useRequestToken) useRequestToken(req.headers);
    if (!(await app.handle(req, res))) app.send(res, 404, { error: 'Page not found.' });
  } catch (error) {
    console.error('Unexpected error:', error.message);
    if (!res.headersSent) app.send(res, 500, { error: 'Something went wrong. Please try again.' });
  }
};
