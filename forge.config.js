// forge.config.js  ← Use this version (January 2026 compatible)
const path = require('path');
const { FuseVersion, FuseV1Options } = require('@electron/fuses');

module.exports = {
  packagerConfig: {
    asar: true,
    icon: path.resolve(__dirname, 'assets', 'logo.ico')
  },
  rebuildConfig: {},
  makers: [
    {
      name: '@electron-forge/maker-squirrel',
      config: {
        name: 'gym_management_system',
        setupExe: 'GymManagementSetup.exe',
        setupIcon: path.resolve(__dirname, 'assets', 'logo.ico')
      }
    },
    {
      name: '@electron-forge/maker-zip',
      platforms: ['win32']
    }
  ],
  plugins: [
    // Ensure plugins use the object syntax expected by Electron Forge
    {
      name: '@electron-forge/plugin-auto-unpack-natives',
      config: {}
    },
    
    {
      name: '@electron-forge/plugin-fuses',
      config: {
        version: FuseVersion.V1,
        [FuseV1Options.EnableCookieEncryption]: true,
        [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
        [FuseV1Options.RunAsNode]: false
      }
    }
  ]
};