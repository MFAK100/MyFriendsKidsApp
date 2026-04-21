module.exports = {
  root: false,
  extends: ["eslint:recommended"],
  parserOptions: {
    ecmaVersion: "latest",
    sourceType: "module"
  },
  rules: {
    "no-console": ["warn", { allow: ["warn", "error"] }]
  }
};
