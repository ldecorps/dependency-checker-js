export default {
  default: {
    paths: ["features/**/*.feature"],
    import: ["features/support/hooks.js", "features/step_definitions/**/*.js"],
    format: ["progress"],
    publishQuiet: true,
  },
};
