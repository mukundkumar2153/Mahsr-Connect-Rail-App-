/**
 * MAHSR Connect Development Runner
 * Launches both Express backend (port 5000) and Vite frontend (port 3000) concurrently.
 */

const { spawn } = require('child_process');
const path = require('path');

console.log('================================================================');
console.log('🚅 STARTING MAHSR CONNECT HIGH-SPEED PLATFORM');
console.log('Hackathon: NavUtkarsh x Leo 2026, PS-01');
console.log('Tagline: "One Journey. One Platform."');
console.log('================================================================\n');

// Start Backend Server
const server = spawn('node', ['src/server.js'], {
  cwd: path.join(__dirname, 'server'),
  stdio: 'inherit',
  shell: true
});

// Start Frontend Client
const client = spawn('npm', ['run', 'dev'], {
  cwd: path.join(__dirname, 'client'),
  stdio: 'inherit',
  shell: true
});

function cleanup() {
  console.log('\nShutting down MAHSR services...');
  server.kill();
  client.kill();
  process.exit();
}

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
