#!/usr/bin/env node

/**
 * Simple test script to verify the project structure and basic functionality
 */

const fs = require('fs');
const path = require('path');

console.log('🚀 Startup SaaS Deals Platform - Setup Verification\n');

// Check if all required directories exist
const requiredDirs = [
  'backend',
  'backend/src',
  'backend/src/config',
  'backend/src/models',
  'backend/src/middleware',
  'backend/src/routes',
  'backend/src/utils',
  'frontend',
  'frontend/app',
  'frontend/components',
  'frontend/components/ui',
  'frontend/hooks',
  'frontend/lib',
  'frontend/styles'
];

console.log('📁 Checking directory structure...');
let allDirsExist = true;
requiredDirs.forEach(dir => {
  if (fs.existsSync(dir)) {
    console.log(`✅ ${dir}/`);
  } else {
    console.log(`❌ ${dir}/`);
    allDirsExist = false;
  }
});

// Check if all required files exist
const requiredFiles = [
  'backend/package.json',
  'backend/tsconfig.json',
  'backend/src/server.ts',
  'backend/src/config/database.ts',
  'backend/src/models/User.ts',
  'backend/src/models/Deal.ts',
  'backend/src/models/Claim.ts',
  'backend/src/middleware/auth.ts',
  'backend/src/routes/auth.ts',
  'backend/src/routes/deals.ts',
  'backend/src/routes/claims.ts',
  'backend/src/utils/validation.ts',
  'frontend/package.json',
  'frontend/tsconfig.json',
  'frontend/next.config.js',
  'frontend/tailwind.config.js',
  'frontend/postcss.config.js',
  'frontend/app/layout.tsx',
  'frontend/app/page.tsx',
  'frontend/app/providers.tsx',
  'frontend/app/auth/login/page.tsx',
  'frontend/app/auth/register/page.tsx',
  'frontend/app/dashboard/page.tsx',
  'frontend/app/deals/page.tsx',
  'frontend/app/deals/[id]/page.tsx',
  'frontend/components/ui/input.tsx',
  'frontend/components/ui/button.tsx',
  'frontend/components/ui/badge.tsx',
  'frontend/components/ui/card.tsx',
  'frontend/components/ui/select.tsx',
  'frontend/components/ui/tabs.tsx',
  'frontend/hooks/useAuth.ts',
  'frontend/lib/api.ts',
  'frontend/lib/auth.ts',
  'frontend/lib/types.ts',
  'frontend/lib/utils.ts',
  'frontend/styles/globals.css',
  'README.md'
];

console.log('\n📄 Checking required files...');
let allFilesExist = true;
requiredFiles.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(`✅ ${file}`);
  } else {
    console.log(`❌ ${file}`);
    allFilesExist = false;
  }
});

// Check package.json contents
console.log('\n📦 Checking package.json files...');

try {
  const backendPackage = JSON.parse(fs.readFileSync('backend/package.json', 'utf8'));
  const frontendPackage = JSON.parse(fs.readFileSync('frontend/package.json', 'utf8'));
  
  console.log('✅ Backend package.json is valid');
  console.log('✅ Frontend package.json is valid');
  
  // Check for required dependencies
  const backendDeps = Object.keys(backendPackage.dependencies || {});
  const frontendDeps = Object.keys(frontendPackage.dependencies || {});
  
  const requiredBackendDeps = ['express', 'mongoose', 'bcrypt', 'jsonwebtoken'];
  const requiredFrontendDeps = ['next', 'react', 'typescript', 'tailwindcss'];
  
  console.log('\n🔧 Checking backend dependencies...');
  requiredBackendDeps.forEach(dep => {
    if (backendDeps.includes(dep)) {
      console.log(`✅ ${dep}`);
    } else {
      console.log(`❌ ${dep}`);
    }
  });
  
  console.log('\n🔧 Checking frontend dependencies...');
  requiredFrontendDeps.forEach(dep => {
    if (frontendDeps.includes(dep)) {
      console.log(`✅ ${dep}`);
    } else {
      console.log(`❌ ${dep}`);
    }
  });
  
} catch (error) {
  console.log('❌ Error reading package.json files');
  console.log(error.message);
}

// Summary
console.log('\n📊 Setup Summary:');
if (allDirsExist && allFilesExist) {
  console.log('🎉 All required files and directories are present!');
  console.log('\n🚀 Next steps:');
  console.log('1. Install dependencies: cd backend && npm install && cd ../frontend && npm install');
  console.log('2. Set up environment variables');
  console.log('3. Start the development servers');
  console.log('4. Test the application');
} else {
  console.log('❌ Some files or directories are missing. Please check the structure above.');
}

console.log('\n✨ Happy coding!');