import React, { useState, useCallback } from 'react';
import { Player, GameState, Question } from './types';
import Lobby from './components/Lobby';
import GameScreen from './components/GameScreen';
import ResultScreen from './components/ResultScreen';
import { generateQuestionFromGemini } from './services/geminiService';
import { NUM_PLAYERS } from './constants';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.Lobby);
  const [players, setPlayers] = useState<Player[]>(
    Array.from({ length: NUM_PLAYERS }, (_, i) => ({
      id: i + 1,
      name: '',
      status: 'waiting',
      answeredAtTime: null,
    }))
  );
  const [question, setQuestion] = useState<Question | null>(null);
  const [gameResult, setGameResult] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGameStart = useCallback(async (newPlayers: Player[]) => {
    setPlayers(newPlayers);
    setGameState(GameState.Loading);
    setError(null);
    try {
      const generatedQuestion = await generateQuestionFromGemini('日本の有名なもの');
      setQuestion(generatedQuestion);
      setGameState(GameState.Playing);
    } catch (e) {
      console.error(e);
      setError('質問の生成に失敗しました。APIキーを確認して、もう一度お試しください。');
      setGameState(GameState.Lobby);
    }
  }, []);

  const handleRoundEnd = useCallback((success: boolean) => {
    setGameResult(success);
    setGameState(GameState.Result);
  }, []);
  
  const handlePlayAgain = useCallback(() => {
    const resetPlayers = players.map(p => ({ ...p, status: 'waiting' as 'waiting', answeredAtTime: null }));
    handleGameStart(resetPlayers);
  }, [players, handleGameStart]);

  const handleBackToLobby = useCallback(() => {
    const initialPlayers = Array.from({ length: NUM_PLAYERS }, (_, i) => ({
      id: i + 1,
      name: '',
      status: 'waiting' as 'waiting',
      answeredAtTime: null,
    }));
    setPlayers(initialPlayers);
    setQuestion(null);
    setGameResult(null);
    setError(null);
    setGameState(GameState.Lobby);
  }, []);


  const renderContent = () => {
    switch (gameState) {
      case GameState.Lobby:
        return <Lobby onGameStart={handleGameStart} initialPlayers={players} error={error} />;
      case GameState.Loading:
        return (
          <div className="flex flex-col items-center justify-center h-screen bg-gray-900 text-white">
            <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-blue-500"></div>
            <p className="mt-4 text-xl">AIが問題を生成中...</p>
          </div>
        );
      case GameState.Playing:
        if (!question) return null;
        return (
          <GameScreen
            players={players}
            setPlayers={setPlayers}
            question={question}
            onRoundEnd={handleRoundEnd}
          />
        );
      case GameState.Result:
        if (gameResult === null || !question) return null;
        return (
          <ResultScreen
            success={gameResult}
            question={question}
            onPlayAgain={handlePlayAgain}
            onBackToLobby={handleBackToLobby}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-cover bg-center bg-no-repeat" style={{ backgroundImage: 'url(https://picsum.photos/1920/1080?blur=5)' }}>
      <div className="min-h-screen bg-black bg-opacity-70 flex items-center justify-center p-4">
        {renderContent()}
      </div>
    </div>
  );
};

export default App;