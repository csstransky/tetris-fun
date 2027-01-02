import javascript from '@eslint/js';
import prettierConfig from 'eslint-config-prettier';
import jsdoc from 'eslint-plugin-jsdoc';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import typescriptEslint from 'typescript-eslint';

const RELATIVE_IMPORT = {
  regex: '^\\.{1,2}/',
  message: "Import through the '@/' alias (for example '@/engine/index.ts'), not a relative path.",
};

const ENGINE_INTERNALS_IMPORT = {
  regex: '^@/engine/(?!index\\.ts$)',
  message: "Code outside the engine imports from '@/engine/index.ts' only.",
};

export default defineConfig([
  globalIgnores(['dist', 'node_modules']),

  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      javascript.configs.recommended,
      typescriptEslint.configs.strictTypeChecked,
      typescriptEslint.configs.stylisticTypeChecked,
      reactHooks.configs.flat['recommended-latest'],
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2023,
      globals: globals.browser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
      'no-restricted-imports': ['error', { patterns: [RELATIVE_IMPORT, ENGINE_INTERNALS_IMPORT] }],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'FunctionDeclaration',
          message: 'Use a const arrow function: `const name = (...) => { ... };`',
        },
        {
          selector:
            'FunctionExpression:not(MethodDefinition > FunctionExpression, Property[method=true] > FunctionExpression, Property[kind=/^(get|set)$/] > FunctionExpression)',
          message: 'Use an arrow function.',
        },
      ],
    },
  },

  // Doc comments must stay valid and match the code. Nothing here forces docs to exist.
  {
    files: ['{src,gallery}/**/*.{ts,tsx}'],
    extends: [
      jsdoc.configs['flat/logical-typescript-error'],
      jsdoc.configs['flat/stylistic-typescript-error'],
      jsdoc.configs['flat/contents-typescript-error'],
    ],
    rules: {
      // Document a parameter only when it adds something, but every name must match the code.
      'jsdoc/check-param-names': ['error', { disableMissingParamChecks: true }],
      'jsdoc/require-hyphen-before-param-description': ['error', 'always'],
      'jsdoc/tag-lines': ['error', 'any', { startLines: 1 }],
      'jsdoc/check-line-alignment': ['error', 'never', { wrapIndent: '  ' }],
      'jsdoc/lines-before-block': 'off',
    },
  },

  // Architecture boundary: the engine is pure game logic with no framework or DOM dependencies.
  {
    files: ['src/engine/**/*.ts'],
    languageOptions: {
      globals: {},
    },
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            RELATIVE_IMPORT,
            {
              regex: '^(react|react-dom)(/.*)?$',
              message:
                'The engine must stay framework-free. Move React code to hooks/ or components/.',
            },
            {
              regex: '^@/(?!engine/)',
              message: 'The engine must not import from outside src/engine/.',
            },
          ],
        },
      ],
      'no-restricted-globals': [
        'error',
        { name: 'window', message: 'The engine must not touch the DOM.' },
        { name: 'document', message: 'The engine must not touch the DOM.' },
        {
          name: 'performance',
          message: 'Inject time through actions instead of reading the clock.',
        },
        { name: 'Date', message: 'Inject time through actions instead of reading the clock.' },
      ],
      'no-restricted-properties': [
        'error',
        {
          object: 'Math',
          property: 'random',
          message: 'Use the injected seeded random number generator so games are deterministic.',
        },
      ],
    },
  },

  // Architecture boundary: graphics are pure data, describing how things look without drawing them.
  {
    files: ['src/graphics/**/*.ts'],
    languageOptions: {
      globals: {},
    },
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            RELATIVE_IMPORT,
            ENGINE_INTERNALS_IMPORT,
            {
              regex: '^(react|react-dom)(/.*)?$',
              message: 'Graphics are pure data. Draw them in render/ or show them in components/.',
            },
            {
              regex: '^@/(?!engine/|graphics/)',
              message: 'Graphics may import only from src/engine/index.ts and src/graphics/.',
            },
          ],
        },
      ],
    },
  },

  {
    files: ['**/*.js'],
    extends: [javascript.configs.recommended],
    languageOptions: { globals: globals.node },
  },

  prettierConfig,
]);
