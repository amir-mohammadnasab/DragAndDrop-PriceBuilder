#!/usr/bin/env node

const { exec, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const readline = require('readline');

// Colors for terminal output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  red: '\x1b[31m',
  cyan: '\x1b[36m'
};

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Utility functions
const log = {
  info: (msg) => console.log(`${colors.blue}ℹ${colors.reset} ${msg}`),
  success: (msg) => console.log(`${colors.green}✓${colors.reset} ${msg}`),
  warning: (msg) => console.log(`${colors.yellow}⚠${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}✗${colors.reset} ${msg}`),
  title: (msg) => console.log(`\n${colors.bright}${colors.cyan}${msg}${colors.reset}\n`)
};

// Check if command exists
function commandExists(command) {
  return new Promise((resolve) => {
    const checkCommand = process.platform === 'win32' ? 'where' : 'which';
    exec(`${checkCommand} ${command}`, (error) => {
      resolve(!error);
    });
  });
}

// Execute command with live output
function runCommand(command, description) {
  return new Promise((resolve, reject) => {
    log.info(description);
    
    const isWindows = process.platform === 'win32';
    const shell = isWindows ? 'cmd.exe' : '/bin/sh';
    const flag = isWindows ? '/c' : '-c';
    
    const child = spawn(shell, [flag, command], {
      stdio: 'inherit',
      shell: true
    });

    child.on('close', (code) => {
      if (code === 0) {
        log.success(`${description} - Complete!`);
        resolve();
      } else {
        log.error(`${description} - Failed with code ${code}`);
        reject(new Error(`Command failed: ${command}`));
      }
    });

    child.on('error', (error) => {
      log.error(`Failed to execute: ${error.message}`);
      reject(error);
    });
  });
}

// Main setup function
async function setup() {
  console.clear();
  
  log.title('🧩 Drag & Drop Pricing Plan Builder - Setup Wizard');
  console.log('Welcome! This script will set up and run the project for you.\n');

  try {
    // Step 1: Check Node.js
    log.title('Step 1: Checking Prerequisites');
    const hasNode = await commandExists('node');
    if (!hasNode) {
      log.error('Node.js is not installed!');
      log.info('Please install Node.js from: https://nodejs.org/');
      process.exit(1);
    }
    
    // Check Node version
    const nodeVersion = process.version;
    log.success(`Node.js ${nodeVersion} detected`);
    
    // Check npm/yarn
    const hasNpm = await commandExists('npm');
    const hasYarn = await commandExists('yarn');
    
    if (!hasNpm && !hasYarn) {
      log.error('Neither npm nor yarn found!');
      process.exit(1);
    }

    // Let user choose package manager
    let packageManager = 'npm';
    if (hasNpm && hasYarn) {
      await new Promise((resolve) => {
        rl.question(`\nWhich package manager would you prefer? (npm/yarn) [npm]: `, (answer) => {
          if (answer.toLowerCase() === 'yarn') {
            packageManager = 'yarn';
          }
          resolve();
        });
      });
    } else if (hasYarn) {
      packageManager = 'yarn';
    }
    
    log.success(`Using ${packageManager}`);

    // Step 2: Check if dependencies are installed
    log.title('Step 2: Checking Dependencies');
    const nodeModulesExists = fs.existsSync(path.join(process.cwd(), 'node_modules'));
    
    if (!nodeModulesExists) {
      log.warning('Dependencies not installed. Installing now...');
      await runCommand(
        packageManager === 'yarn' ? 'yarn install' : 'npm install',
        'Installing dependencies'
      );
    } else {
      log.success('Dependencies already installed');
      
      // Ask if user wants to update
      await new Promise((resolve) => {
        rl.question('\nDo you want to update dependencies? (y/N): ', (answer) => {
          if (answer.toLowerCase() === 'y') {
            runCommand(
              packageManager === 'yarn' ? 'yarn install' : 'npm install',
              'Updating dependencies'
            ).then(resolve).catch(resolve);
          } else {
            resolve();
          }
        });
      });
    }

    // Step 3: Check for .env file
    log.title('Step 3: Environment Setup');
    const envExists = fs.existsSync(path.join(process.cwd(), '.env'));
    
    if (!envExists) {
      log.info('Creating .env file with default settings...');
      const envContent = `# Pricing Plan Builder Configuration
PORT=3000
REACT_APP_VERSION=1.0.0
REACT_APP_ENV=development
`;
      fs.writeFileSync('.env', envContent);
      log.success('.env file created');
    } else {
      log.success('.env file exists');
    }

    // Step 4: Choose action
    log.title('Step 4: Choose Action');
    console.log('\nWhat would you like to do?\n');
    console.log('1. Start development server (hot-reload enabled)');
    console.log('2. Build for production');
    console.log('3. Build and preview production');
    console.log('4. Run tests');
    console.log('5. Exit\n');

    await new Promise((resolve) => {
      rl.question('Enter your choice (1-5) [1]: ', async (answer) => {
        const choice = answer || '1';
        
        switch(choice) {
          case '1':
            log.title('🚀 Starting Development Server');
            console.log('\n' + colors.bright + 'The application will open in your browser shortly...' + colors.reset);
            console.log(colors.cyan + 'URL: http://localhost:3000' + colors.reset);
            console.log(colors.yellow + '\nPress Ctrl+C to stop the server\n' + colors.reset);
            
            await runCommand(
              packageManager === 'yarn' ? 'yarn start' : 'npm start',
              'Starting development server'
            );
            break;
            
          case '2':
            log.title('📦 Building for Production');
            await runCommand(
              packageManager === 'yarn' ? 'yarn build' : 'npm run build',
              'Creating production build'
            );
            log.success('\nProduction build created in ./build directory');
            log.info('You can deploy this directory to any static hosting service');
            break;
            
          case '3':
            log.title('📦 Building and Previewing Production');
            await runCommand(
              packageManager === 'yarn' ? 'yarn build' : 'npm run build',
              'Creating production build'
            );
            
            // Install serve globally if not exists
            const hasServe = await commandExists('serve');
            if (!hasServe) {
              log.info('Installing serve for preview...');
              await runCommand(
                packageManager === 'yarn' ? 'yarn global add serve' : 'npm install -g serve',
                'Installing serve'
              );
            }
            
            log.info('Starting production preview server...');
            await runCommand('serve -s build -l 3000', 'Preview server running');
            break;
            
          case '4':
            log.title('🧪 Running Tests');
            await runCommand(
              packageManager === 'yarn' ? 'yarn test' : 'npm test',
              'Running test suite'
            );
            break;
            
          case '5':
            log.info('Goodbye! 👋');
            break;
            
          default:
            log.warning('Invalid choice. Exiting...');
        }
        resolve();
      });
    });

  } catch (error) {
    log.error(`Setup failed: ${error.message}`);
    process.exit(1);
  } finally {
    rl.close();
  }
}

// Run the setup
setup().catch((error) => {
  console.error('Unexpected error:', error);
  process.exit(1);
});