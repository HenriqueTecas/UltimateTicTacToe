import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import SuperTicTacToe from './src/components/SuperTicTacToe';

const App: React.FC = () => {
  return (
    <SafeAreaProvider>
      <SuperTicTacToe />
    </SafeAreaProvider>
  );
};

export default App;