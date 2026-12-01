import js from '@eslint/js';
import globals from 'globals';
import n from 'eslint-plugin-n';

export default [
  { ignores: ['node_modules', 'storage'] },
  js.configs.recommended,
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.node },
    },
    plugins: { n },
    rules: {
      // Catches imports of files that do not exist (the `ideas.js` crash)
      'n/no-missing-import': 'error',
      // Unused variables are warnings, not failures
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_|^next$|^req$|^res$', caughtErrors: 'none' }],
    },
  },
];