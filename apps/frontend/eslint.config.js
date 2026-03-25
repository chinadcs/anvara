import { reactConfig } from '@anvara/eslint-config';
import globals from 'globals';

export default [
  ...reactConfig,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
    rules: {
      // Frontend-specific rules
    },
  },
];
