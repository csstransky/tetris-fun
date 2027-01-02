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

/** What each folder in `src/` may import. A folder left out of a list is out of bounds. */
const LAYER_IMPORTS = {
  engine: ['engine'],
  graphics: ['engine', 'graphics'],
  render: ['engine', 'graphics', 'render'],
  input: ['engine', 'input'],
  runtime: ['engine', 'input', 'runtime'],
  lib: ['engine', 'render', 'lib'],
  hooks: ['engine', 'graphics', 'render', 'input', 'runtime', 'lib', 'hooks'],
  components: ['engine', 'graphics', 'render', 'input', 'runtime', 'lib', 'hooks', 'components'],
};

const REACT_LAYERS = ['hooks', 'components'];

const GALLERY_IMPORT = {
  regex: '^@gallery/',
  message: 'The gallery imports from src/, never the reverse.',
};

const REACT_IMPORT = {
  regex: '^(react|react-dom)(/.*)?$',
  message: 'Only hooks/ and components/ may use React. Move the React part there.',
};

const REACT_EFFECTS = {
  name: 'react',
  importNames: ['useEffect', 'useLayoutEffect', 'useInsertionEffect'],
  message:
    'Components do not run effects. Derive the value while rendering, handle it in the event that caused it, or add a named hook in src/hooks/ for an outside system.',
};

const layerBoundary = (layer) => {
  const allowed = LAYER_IMPORTS[layer];
  const patterns = [
    RELATIVE_IMPORT,
    GALLERY_IMPORT,
    {
      regex: `^@/(?!(?:${allowed.join('|')})/)`,
      message: `src/${layer}/ may import only from: ${allowed.join(', ')}. Move the code to the layer that owns it, or pass the value in.`,
    },
  ];
  if (layer !== 'engine') {
    patterns.push(ENGINE_INTERNALS_IMPORT);
  }
  if (!REACT_LAYERS.includes(layer)) {
    patterns.push(REACT_IMPORT);
  }
  return {
    files: [`src/${layer}/**/*.{ts,tsx}`],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns, paths: layer === 'components' ? [REACT_EFFECTS] : [] },
      ],
    },
  };
};

const TIMER_MESSAGE =
  'Only src/runtime/ and src/input/ schedule work. React to a GameController event or frame instead of waiting.';
const TIMER_NAMES = ['setTimeout', 'setInterval', 'requestAnimationFrame', 'requestIdleCallback'];
const TIMERS = TIMER_NAMES.map((name) => ({ name, message: TIMER_MESSAGE }));
const WINDOW_TIMERS = TIMER_NAMES.map((property) => ({
  object: 'window',
  property,
  message: TIMER_MESSAGE,
}));

export default defineConfig([
  globalIgnores(['dist', 'node_modules']),

  // No eslint-disable comments: fix the cause, or change the rule here where it gets reviewed.
  { linterOptions: { noInlineConfig: true } },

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

  ...Object.keys(LAYER_IMPORTS).map(layerBoundary),

  // Frames and timers belong to the game loop and the input devices; everything else is driven.
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/runtime/**', 'src/input/**'],
    rules: {
      'no-restricted-globals': ['error', ...TIMERS],
      'no-restricted-properties': ['error', ...WINDOW_TIMERS],
    },
  },

  // The engine and the graphics are pure: no DOM, clock or unseeded randomness.
  {
    files: ['src/engine/**/*.ts', 'src/graphics/**/*.ts'],
    languageOptions: {
      globals: {},
    },
    rules: {
      'no-restricted-globals': [
        'error',
        ...TIMERS,
        { name: 'window', message: 'Pure layers must not touch the DOM.' },
        { name: 'document', message: 'Pure layers must not touch the DOM.' },
        {
          name: 'performance',
          message: 'Take time as an argument (the Tick action, or the scene) instead.',
        },
        {
          name: 'Date',
          message: 'Take time as an argument (the Tick action, or the scene) instead.',
        },
      ],
      'no-restricted-properties': [
        'error',
        {
          object: 'Math',
          property: 'random',
          message: 'Use the seeded generator (engine) or `noise` (graphics) so output repeats.',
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
