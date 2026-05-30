export default {
  transform: {}, // No need for babel-jest if we use Node's native ESM support
  testEnvironment: 'node',
  clearMocks: true,
  moduleFileExtensions: ['js', 'json', 'node'],
  testMatch: ['**/__tests__/**/*.js', '**/?(*.)+(spec|test).js'],
  coverageDirectory: 'coverage',
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/app.js',
    '!src/server.js',
    '!src/seed.js',
    '!src/prisma.js' // exclude prisma instantiation
  ]
};
