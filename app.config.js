// app.json holds the config. This only adds the web base path when building
// the installable web app for GitHub Pages (scripts/build-pwa.mjs sets it).
module.exports = ({ config }) =>
  process.env.GYM_BASE_URL
    ? { ...config, experiments: { ...config.experiments, baseUrl: process.env.GYM_BASE_URL } }
    : config;
