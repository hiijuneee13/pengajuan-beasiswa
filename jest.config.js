module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/src/test'],
  collectCoverageFrom: ['src/main/**/*.js', '!src/main/server.js', '!src/main/db/seed.js'],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'text-summary', 'lcov'],
};
