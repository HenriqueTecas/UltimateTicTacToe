import React from 'react';
import { AppRegistry } from 'react-native';
import App from './App.web';

// Register the app
AppRegistry.registerComponent('UltimateTicTacToe', () => App);

// Mount to DOM
AppRegistry.runApplication('UltimateTicTacToe', {
  rootTag: document.getElementById('root'),
  initialProps: {}
});

// Debug information - remove after debugging
console.log('React Native Web app initialized');