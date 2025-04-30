import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  ScrollView, 
  SafeAreaView, 
  StatusBar,
  Dimensions,
  Alert
} from 'react-native';

const { width } = Dimensions.get('window');
const boardSize = width - 40; // Account for padding

const SuperTicTacToe = () => {
  // Initialize 9 empty boards (each with 9 cells)
  const initialBoards = Array(9).fill().map(() => Array(9).fill(null));
  
  // Game state
  const [boards, setBoards] = useState(initialBoards);
  const [currentPlayer, setCurrentPlayer] = useState('X');
  const [activeBoardIndex, setActiveBoardIndex] = useState(null); // The board where the next move must be played (null means any board)
  const [boardWinners, setBoardWinners] = useState(Array(9).fill(null));
  const [gameWinner, setGameWinner] = useState(null);
  const [gameHistory, setGameHistory] = useState([]);

  // Winning combinations for any tic-tac-toe board
  const winCombos = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6]             // Diagonals
  ];

  // Check if a player has won a single board
  const checkBoardWin = (boardCells) => {
    for (const [a, b, c] of winCombos) {
      if (boardCells[a] && boardCells[a] === boardCells[b] && boardCells[a] === boardCells[c]) {
        return boardCells[a]; // Return the winner (X or O)
      }
    }
    
    // Check for a draw (all cells filled)
    if (boardCells.every(cell => cell !== null)) {
      return 'draw';
    }
    
    return null; // No winner yet
  };

  // Check if a player has won the entire game
  const checkGameWin = () => {
    for (const [a, b, c] of winCombos) {
      if (
        boardWinners[a] && 
        boardWinners[a] !== 'draw' && 
        boardWinners[a] === boardWinners[b] && 
        boardWinners[a] === boardWinners[c]
      ) {
        return boardWinners[a]; // Return the winner (X or O)
      }
    }
    
    // Check for a draw (all boards have a result)
    if (boardWinners.every(winner => winner !== null)) {
      return 'draw';
    }
    
    return null; // No winner yet
  };

  // Handle a cell click
  const handleCellPress = (boardIndex, cellIndex) => {
    // If the game is already won, do nothing
    if (gameWinner) return;
    
    // If a specific board is active and this isn't it, do nothing
    if (activeBoardIndex !== null && boardIndex !== activeBoardIndex) return;
    
    // If this board is already won or a draw, do nothing
    if (boardWinners[boardIndex] !== null) return;
    
    // If this cell is already filled, do nothing
    if (boards[boardIndex][cellIndex] !== null) return;
    
    // Make the move
    const newBoards = [...boards];
    newBoards[boardIndex] = [...newBoards[boardIndex]];
    newBoards[boardIndex][cellIndex] = currentPlayer;
    setBoards(newBoards);
    
    // Record the move in history
    const newHistory = [...gameHistory, {
      boardIndex,
      cellIndex,
      player: currentPlayer
    }];
    setGameHistory(newHistory);
    
    // Check if this move won the board
    const winner = checkBoardWin(newBoards[boardIndex]);
    if (winner) {
      const newBoardWinners = [...boardWinners];
      newBoardWinners[boardIndex] = winner;
      setBoardWinners(newBoardWinners);
      
      // Check if this board win resulted in a game win
      const gameResult = checkGameWin();
      if (gameResult) {
        setGameWinner(gameResult);
      }
    }
    
    // Determine the next active board
    // If the corresponding board is already complete (won or draw), 
    // then the player can choose any board
    if (boardWinners[cellIndex] !== null) {
      setActiveBoardIndex(null);
    } else {
      setActiveBoardIndex(cellIndex);
    }
    
    // Switch players
    setCurrentPlayer(currentPlayer === 'X' ? 'O' : 'X');
  };

  // Restart the game
  const restartGame = () => {
    setBoards(Array(9).fill().map(() => Array(9).fill(null)));
    setCurrentPlayer('X');
    setActiveBoardIndex(null);
    setBoardWinners(Array(9).fill(null));
    setGameWinner(null);
    setGameHistory([]);
  };

  // Get the appropriate board background color
  const getBoardBackgroundColor = (boardIndex) => {
    if (boardWinners[boardIndex] === 'X') {
      return '#e3f2fd'; // Light blue for X
    } else if (boardWinners[boardIndex] === 'O') {
      return '#ffebee'; // Light red for O
    } else if (boardWinners[boardIndex] === 'draw') {
      return '#f0f0f0'; // Light gray for draw
    } else if (activeBoardIndex === null || activeBoardIndex === boardIndex) {
      return '#fff9c4'; // Light yellow for active boards
    } else {
      return '#f5f5f5'; // Default light gray for inactive boards
    }
  };

  // Check if a board is playable
  const isBoardPlayable = (boardIndex) => {
    // If the game is over, no board is playable
    if (gameWinner) return false;
    
    // If the board is already won or is a draw, it's not playable
    if (boardWinners[boardIndex] !== null) return false;
    
    // If there's an active board and this isn't it, it's not playable
    if (activeBoardIndex !== null && boardIndex !== activeBoardIndex) return false;
    
    return true;
  };

  // Check if a cell is playable
  const isCellPlayable = (boardIndex, cellIndex) => {
    // First check if the board is playable
    if (!isBoardPlayable(boardIndex)) return false;
    
    // Then check if the cell is empty
    return boards[boardIndex][cellIndex] === null;
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.title}>Ultimate Tic Tac Toe</Text>
        
        {gameWinner ? (
          <Text style={styles.status}>
            {gameWinner === 'draw' 
              ? "Game Over: It's a draw!" 
              : `Game Over: Player ${gameWinner} wins!`}
          </Text>
        ) : (
          <Text style={styles.status}>
            Player {currentPlayer}'s turn
            {activeBoardIndex !== null 
              ? ` (must play in board ${activeBoardIndex + 1})` 
              : ` (can play in any available board)`}
          </Text>
        )}
        
        {/* Main game board (3x3 grid of smaller boards) */}
        <View style={styles.gameBoard}>
          {Array(9).fill().map((_, boardIndex) => (
            <View 
              key={boardIndex} 
              style={[
                styles.board,
                { backgroundColor: getBoardBackgroundColor(boardIndex) }
              ]}
            >
              {/* Show big X or O for won boards */}
              {boardWinners[boardIndex] && boardWinners[boardIndex] !== 'draw' && (
                <View style={styles.winnerOverlay}>
                  <Text style={[
                    styles.bigWinner,
                    boardWinners[boardIndex] === 'X' ? styles.winnerX : styles.winnerO
                  ]}>
                    {boardWinners[boardIndex]}
                  </Text>
                </View>
              )}
              
              {/* Individual cells within each board (3x3 grid) */}
              <View style={styles.boardGrid}>
                {Array(9).fill().map((_, cellIndex) => (
                  <TouchableOpacity
                    key={cellIndex}
                    style={[
                      styles.cell,
                      boards[boardIndex][cellIndex] === 'X' && styles.cellX,
                      boards[boardIndex][cellIndex] === 'O' && styles.cellO,
                      !isCellPlayable(boardIndex, cellIndex) && styles.cellDisabled
                    ]}
                    onPress={() => handleCellPress(boardIndex, cellIndex)}
                    disabled={!isCellPlayable(boardIndex, cellIndex)}
                  >
                    <Text 
                      style={[
                        styles.cellText,
                        boards[boardIndex][cellIndex] === 'X' && styles.textX,
                        boards[boardIndex][cellIndex] === 'O' && styles.textO,
                      ]}
                    >
                      {boards[boardIndex][cellIndex]}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ))}
        </View>
        
        <TouchableOpacity
          style={styles.button}
          onPress={restartGame}
        >
          <Text style={styles.buttonText}>Restart Game</Text>
        </TouchableOpacity>
        
        {/* Game rules */}
        <View style={styles.rulesContainer}>
          <Text style={styles.sectionTitle}>Game Rules:</Text>
          <View style={styles.rulesList}>
            <Text style={styles.rule}>• The game board consists of 9 smaller Tic Tac Toe boards arranged in a 3x3 grid.</Text>
            <Text style={styles.rule}>• To win the game, you need to win 3 small boards in a row (horizontally, vertically, or diagonally).</Text>
            <Text style={styles.rule}>• The first move can be made anywhere, but subsequent moves must be made in the small board corresponding to the position of the previous move.</Text>
            <Text style={styles.rule}>• If a player is sent to a board that is already won or filled, they can choose any available board.</Text>
            <Text style={styles.rule}>• Highlighted yellow boards are the ones where you can currently make a move.</Text>
          </View>
        </View>
        
        {/* Move history */}
        <View style={styles.historyContainer}>
          <Text style={styles.sectionTitle}>Move History:</Text>
          <ScrollView style={styles.historyScroll}>
            {gameHistory.length === 0 ? (
              <Text style={styles.historyText}>No moves yet</Text>
            ) : (
              gameHistory.map((move, index) => (
                <Text key={index} style={styles.historyText}>
                  Move {index + 1}: Player {move.player} placed in board {move.boardIndex + 1}, cell {move.cellIndex + 1}
                </Text>
              ))
            )}
          </ScrollView>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContainer: {
    alignItems: 'center',
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  status: {
    fontSize: 18,
    marginBottom: 16,
    textAlign: 'center',
    fontWeight: '600',
  },
  gameBoard: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: boardSize,
    height: boardSize,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#333',
  },
  board: {
    width: boardSize / 3,
    height: boardSize / 3,
    padding: 2,
    position: 'relative',
    borderWidth: 1,
    borderColor: '#333',
  },
  boardGrid: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: '33.3333%',
    height: '33.3333%',
    backgroundColor: 'white',
    borderWidth: 0.5,
    borderColor: '#999',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cellX: {
    backgroundColor: '#f0f8ff', // Very light blue
  },
  cellO: {
    backgroundColor: '#fff0f0', // Very light red
  },
  cellDisabled: {
    opacity: 0.7,
  },
  cellText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  textX: {
    color: '#2196F3', // Blue
  },
  textO: {
    color: '#F44336', // Red
  },
  winnerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    zIndex: 10,
  },
  bigWinner: {
    fontSize: 60,
    fontWeight: 'bold',
  },
  winnerX: {
    color: '#2196F3',
  },
  winnerO: {
    color: '#F44336',
  },
  button: {
    backgroundColor: '#3f51b5',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 4,
    marginBottom: 20,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  rulesContainer: {
    width: '100%',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  rulesList: {
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  rule: {
    fontSize: 14,
    marginBottom: 6,
    lineHeight: 20,
  },
  historyContainer: {
    width: '100%',
  },
  historyScroll: {
    maxHeight: 150,
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  historyText: {
    fontSize: 14,
    marginBottom: 4,
  }
});

export default SuperTicTacToe;