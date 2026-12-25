const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    // Sounds are loaded with require(), which is how React Native packs files into the app
    files: ['src/shared/sound.ts'],
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
  { ignores: ['dist/*', '.expo/*', 'design/*', 'tools/*'] },
]);
