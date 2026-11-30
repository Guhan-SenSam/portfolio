import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import { defineConfig } from 'eslint/config';
import globals from 'globals';

export default defineConfig(
  { ignores: ['dist', '.astro', 'node_modules', 'docs', 'reference', 'tools', 'public'] },
  {
    files: ['**/*.{ts,tsx,mjs,js}'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
  {
    files: ['src/**/*.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        { selector: "JSXNamespacedName[namespace.name='client']", message: 'No client:* directive (docs/DEVELOPING.md).' },
        { selector: 'CallExpression[callee.name=/^use(State|Effect)$/]', message: 'No useState/useEffect: behaviour is CSS plus the inline script.' },
        { selector: 'MemberExpression[property.name=/^use(State|Effect)$/]', message: 'No useState/useEffect: behaviour is CSS plus the inline script.' },
        { selector: 'ImportSpecifier[imported.name=/^use(State|Effect)$/]', message: 'No useState/useEffect: behaviour is CSS plus the inline script.' },
        { selector: 'JSXAttribute[name.name=/^on[A-Z]/]', message: 'No event handler props.' },
      ],
    },
  },
);
