import React from 'react';
import { View } from 'react-native';
import SuperTicTacToe from './src/components/SuperTicTacToe.web';

// Web-specific version that doesn't use SafeAreaProvider
const App = () => {
  return (
    <View style={{ flex: 1 }}>
      <SuperTicTacToe />
    </View>
  );
};

export default App;