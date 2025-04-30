import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  ScrollView, 
  SafeAreaView,
  Dimensions,
  Platform
} from 'react-native';

// Get screen dimensions for responsive design
const { width, height } = Dimensions.get('window');
const isWeb = Platform.OS === 'web';

// Calculate board size based on screen size
const calculateBoardSize = () => {
  // For web, use a different calculation approach
  if (isWeb) {
    return Math.min(width * 0.9, 500); // Max 500px width but scale down on small screens
  }
  
  // For mobile, make it proportional to screen width with some padding
  return width * 0.9;
};

const boardSize = calculateBoardSize();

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
      return 'rgba(33, 150, 243, 0.2)'; // Light blue for X
    } else if (boardWinners[boardIndex] === 'O') {
      return 'rgba(244, 67, 54, 0.2)'; // Light red for O
    } else if (boardWinners[boardIndex] === 'draw') {
      return 'rgba(158, 158, 158, 0.2)'; // Light gray for draw
    } else if (activeBoardIndex === null || activeBoardIndex === boardIndex) {
      return 'rgba(255, 235, 59, 0.2)'; // Light yellow for active boards
    } else {
      return 'rgba(245, 245, 245, 0.5)'; // Very light gray for inactive boards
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

  // Get player symbol with styling
  const PlayerSymbol = ({ player, size = 'medium' }) => {
    const sizeStyles = {
      small: { fontSize: 16 },
      medium: { fontSize: 18 },
      large: { fontSize: 24 },
      xlarge: { fontSize: 48 }
    };
    
    return (
      <Text 
        style={[
          styles.playerSymbol,
          player === 'X' ? styles.symbolX : styles.symbolO,
          sizeStyles[size] || sizeStyles.medium
        ]}
      >
        {player}
      </Text>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.header}>
          <Text style={styles.title}>Ultimate Tic Tac Toe</Text>
          
          {gameWinner ? (
            <View style={styles.statusContainer}>
              <Text style={styles.status}>
                {gameWinner === 'draw' 
                  ? "It's a draw!" 
                  : "Player "}
                {gameWinner !== 'draw' && <PlayerSymbol player={gameWinner} size="medium" />}
                {gameWinner !== 'draw' && " wins!"}
              </Text>
            </View>
          ) : (
            <View style={styles.statusContainer}>
              <Text style={styles.status}>
                Player <PlayerSymbol player={currentPlayer} size="medium" /> turn
                {activeBoardIndex !== null 
                  ? ` (board ${activeBoardIndex + 1})` 
                  : ` (any board)`}
              </Text>
            </View>
          )}
        </View>

        {/* Main game board (3x3 grid of smaller boards) */}
        <View style={styles.gameBoardContainer}>
          <View style={styles.gameBoard}>
            {Array(9).fill().map((_, boardIndex) => {
              const rowIndex = Math.floor(boardIndex / 3);
              const colIndex = boardIndex % 3;
              
              return (
                <View 
                  key={boardIndex} 
                  style={[
                    styles.board,
                    { backgroundColor: getBoardBackgroundColor(boardIndex) },
                    activeBoardIndex === boardIndex && styles.activeBoard,
                    // Position each board using absolute positioning
                    {
                      position: 'absolute',
                      top: rowIndex * (boardSize / 3),
                      left: colIndex * (boardSize / 3),
                      width: boardSize / 3,
                      height: boardSize / 3,
                    }
                  ]}
                >
                  {/* Show big X or O for won boards */}
                  {boardWinners[boardIndex] && boardWinners[boardIndex] !== 'draw' && (
                    <View style={styles.winnerOverlay}>
                      <PlayerSymbol player={boardWinners[boardIndex]} size="xlarge" />
                    </View>
                  )}
                  
                  {/* Individual cells within each board (3x3 grid) */}
                  <View style={styles.boardGrid}>
                    {Array(9).fill().map((_, cellIndex) => {
                      const cellRowIndex = Math.floor(cellIndex / 3);
                      const cellColIndex = cellIndex % 3;
                      const cellContent = boards[boardIndex][cellIndex];
                      const playable = isCellPlayable(boardIndex, cellIndex);
                      
                      return (
                        <TouchableOpacity
                          key={cellIndex}
                          style={[
                            styles.cell,
                            // Position each cell using absolute positioning
                            {
                              position: 'absolute',
                              top: cellRowIndex * ((boardSize / 3) / 3),
                              left: cellColIndex * ((boardSize / 3) / 3),
                              width: (boardSize / 3) / 3,
                              height: (boardSize / 3) / 3,
                            },
                            cellContent === 'X' && styles.cellX,
                            cellContent === 'O' && styles.cellO,
                            !playable && styles.cellDisabled
                          ]}
                          onPress={() => handleCellPress(boardIndex, cellIndex)}
                          disabled={!playable}
                          activeOpacity={0.7}
                        >
                          {cellContent && (
                            <PlayerSymbol 
                              player={cellContent} 
                              size={cellContent === 'X' ? 'medium' : 'medium'} 
                            />
                          )}
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              );
            })}
          </View>
        </View>
        
        <TouchableOpacity
          style={styles.button}
          onPress={restartGame}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>Restart Game</Text>
        </TouchableOpacity>
        
        {/* Game rules */}
        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>Game Rules:</Text>
          <View style={styles.infoContent}>
            <Text style={styles.infoText}>• 9 small Tic Tac Toe boards arranged in a 3x3 grid.</Text>
            <Text style={styles.infoText}>• Win 3 small boards in a row to win the game.</Text>
            <Text style={styles.infoText}>• The first move can be made anywhere.</Text>
            <Text style={styles.infoText}>• Your move sends your opponent to the corresponding board.</Text>
            <Text style={styles.infoText}>• If sent to a completed board, they can play anywhere.</Text>
            <Text style={styles.infoText}>• Highlighted yellow boards are active.</Text>
          </View>
        </View>
        
        {/* Move history */}
        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>Move History:</Text>
          <View style={styles.infoContent}>
            {gameHistory.length === 0 ? (
              <Text style={styles.infoText}>No moves yet</Text>
            ) : (
              <ScrollView style={styles.historyScroll} nestedScrollEnabled={true}>
                {gameHistory.map((move, index) => (
                  <Text key={index} style={styles.historyText}>
                    Move {index + 1}: Player <PlayerSymbol player={move.player} size="small" /> placed in board {move.boardIndex + 1}, cell {move.cellIndex + 1}
                  </Text>
                ))}
              </ScrollView>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollContainer: {
    alignItems: 'center',
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 16,
    width: '100%',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#343a40',
    textAlign: 'center',
  },
  statusContainer: {
    backgroundColor: 'white',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    marginBottom: 16,
    width: '100%',
    maxWidth: boardSize,
  },
  status: {
    fontSize: 18,
    textAlign: 'center',
    fontWeight: '500',
    color: '#343a40',
  },
  gameBoardContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    width: '100%',
  },
  gameBoard: {
    width: boardSize,
    height: boardSize,
    backgroundColor: '#343a40',
    borderRadius: 8,
    padding: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
    position: 'relative',
  },
  board: {
    position: 'absolute',
    padding: 1,
    borderWidth: 1,
    borderColor: '#343a40',
    backgroundColor: 'white',
  },
  activeBoard: {
    borderWidth: 2,
    borderColor: '#ffc107',
  },
  boardGrid: {
    flex: 1,
    position: 'relative',
  },
  cell: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
    borderWidth: 0.5,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  cellX: {
    backgroundColor: 'rgba(33, 150, 243, 0.05)',
  },
  cellO: {
    backgroundColor: 'rgba(244, 67, 54, 0.05)',
  },
  cellDisabled: {
    opacity: 0.5,
  },
  playerSymbol: {
    fontWeight: 'bold',
  },
  symbolX: {
    color: '#2196F3', // Blue
  },
  symbolO: {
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
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    zIndex: 10,
  },
  button: {
    backgroundColor: '#3f51b5',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginVertical: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  infoSection: {
    width: '100%',
    maxWidth: boardSize,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#343a40',
  },
  infoContent: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  infoText: {
    fontSize: 14,
    marginBottom: 6,
    lineHeight: 20,
    color: '#495057',
  },
  historyScroll: {
    maxHeight: 150,
  },
  historyText: {
    fontSize: 14,
    marginBottom: 4,
    color: '#495057',
    flexDirection: 'row',
    alignItems: 'center',
  }
});

export default SuperTicTacToe;