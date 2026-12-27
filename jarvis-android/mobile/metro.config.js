const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
const jarvisAppRoot = path.resolve(__dirname, '../../mobile');
const appNodeModules = path.resolve(__dirname, 'node_modules');

config.watchFolders = [...config.watchFolders, jarvisAppRoot];
config.resolver.extraNodeModules = {
  ...config.resolver.extraNodeModules,
  react: path.join(appNodeModules, 'react'),
  'react-native': path.join(appNodeModules, 'react-native'),
  'expo-status-bar': path.join(appNodeModules, 'expo-status-bar'),
};

module.exports = config;
