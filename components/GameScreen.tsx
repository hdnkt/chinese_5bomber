import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Player, Question } from '../types';
import { ROUND_TIME_SECONDS } from '../constants';

interface GameScreenProps {
  players: Player[];
  setPlayers: React.Dispatch<React.SetStateAction<Player[]>>;
  question: Question;
  onRoundEnd: (success: boolean) => void;
}

const normalizeAnswer = (answer: string): string => {
  return answer.trim().toLowerCase().replace(/\s+/g, '');
};

const podColors = [
  { main: 'bg-blue-500', glow: 'shadow-[0_0_20px_5px] shadow-blue-500/70', from: 'from-blue-400', to: 'to-blue-600' },
  { main: 'bg-green-500', glow: 'shadow-[0_0_20px_5px] shadow-green-500/70', from: 'from-green-400', to: 'to-green-600' },
  { main: 'bg-yellow-500', glow: 'shadow-[0_0_20px_5px] shadow-yellow-500/70', from: 'from-yellow-400', to: 'to-yellow-600' },
  { main: 'bg-orange-500', glow: 'shadow-[0_0_20px_5px] shadow-orange-500/70', from: 'from-orange-400', to: 'to-orange-600' },
  { main: 'bg-red-500', glow: 'shadow-[0_0_20px_5px] shadow-red-500/70', from: 'from-red-400', to: 'to-red-600' },
];


const GameScreen: React.FC<GameScreenProps> = ({ players, setPlayers, question, onRoundEnd }) => {
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_TIME_SECONDS);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [answeredCorrectly, setAnsweredCorrectly] = useState<string[]>([]);
  const [lastAnswer, setLastAnswer] = useState<{ playerIndex: number; text: string; isCorrect: boolean } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, [currentPlayerIndex]);

  useEffect(() => {
    if (lastAnswer) {
      const timer = setTimeout(() => {
        setLastAnswer(null);
      }, 3000); // Clear bubble after 3 seconds
      return () => clearTimeout(timer);
    }
  }, [lastAnswer]);

  // Effect to reset an 'incorrect' player back to 'waiting' after a short delay
  useEffect(() => {
    const incorrectPlayer = players.find(p => p.status === 'incorrect');
    if (incorrectPlayer) {
      const timer = setTimeout(() => {
        setPlayers(currentPlayers =>
          currentPlayers.map(p => (p.id === incorrectPlayer.id ? { ...p, status: 'waiting' } : p))
        );
      }, 1500); // Reset after 1.5s so the visual effect can be seen
      return () => clearTimeout(timer);
    }
  }, [players, setPlayers]);
  
  const handleGameOver = useCallback((success: boolean) => {
    onRoundEnd(success);
  }, [onRoundEnd]);

  useEffect(() => {
    if (timeLeft <= 0) {
      handleGameOver(false);
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, handleGameOver]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = normalizeAnswer(currentAnswer);
    if (!normalized) return;

    const isCorrect = question.answers.includes(normalized) && !answeredCorrectly.includes(normalized);
    
    setLastAnswer({ playerIndex: currentPlayerIndex, text: currentAnswer, isCorrect });

    if (isCorrect) {
        const newAnsweredCorrectly = [...answeredCorrectly, normalized];
        setAnsweredCorrectly(newAnsweredCorrectly);

        if (newAnsweredCorrectly.length === players.length) {
            setPlayers(currentPlayers => currentPlayers.map((p, i) => 
                i === currentPlayerIndex ? { ...p, status: 'correct', answeredAtTime: timeLeft } : p
            ));
            handleGameOver(true);
            setCurrentAnswer('');
            return;
        }
        
        setPlayers(currentPlayers => {
            const newPlayers = currentPlayers.map((p, i) => {
                if (i === currentPlayerIndex) {
                    return { ...p, status: 'correct', answeredAtTime: timeLeft };
                }
                return p;
            });

            let nextIndex = (currentPlayerIndex + 1) % newPlayers.length;
            while (newPlayers[nextIndex].status === 'correct') {
                nextIndex = (nextIndex + 1) % newPlayers.length;
            }
            setCurrentPlayerIndex(nextIndex);

            return newPlayers;
        });

    } else { // On incorrect answer
        setPlayers(currentPlayers => 
            currentPlayers.map((p, i) =>
                i === currentPlayerIndex ? { ...p, status: 'incorrect' } : p
            )
        );
        // Do not change current player index
    }

    setCurrentAnswer('');
  };
  
  const calculateBarHeight = (player: Player) => {
    if (player.status === 'correct' && player.answeredAtTime !== null) {
      return ((ROUND_TIME_SECONDS - player.answeredAtTime) / ROUND_TIME_SECONDS) * 100;
    }
    return ((ROUND_TIME_SECONDS - timeLeft) / ROUND_TIME_SECONDS) * 100;
  };

  const getPodStatusClasses = (index: number) => {
    const player = players[index];
    const isActive = currentPlayerIndex === index;
    
    let classes = 'transition-all duration-300 ';
    if (isActive) {
      classes += `${podColors[index].glow} animate-pulse`;
    }
    if (player.status === 'correct') {
      classes += 'shadow-[0_0_30px_10px] shadow-green-400/80';
    }
    if (player.status === 'incorrect') {
      classes += 'shadow-[0_0_30px_10px] shadow-red-500/80';
    }
    return classes;
  }

  return (
    <div className="w-full h-screen flex flex-col items-center justify-between p-4 relative overflow-hidden bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-gray-700 via-gray-900 to-black">
        <div className="w-full flex-grow flex items-end justify-center gap-4 md:gap-8 pt-20 z-0">
          {players.map((player, index) => (
            <div key={player.id} className={`relative flex flex-col items-center ${getPodStatusClasses(index)}`}>
              {/* Speech Bubble */}
              {lastAnswer && lastAnswer.playerIndex === index && (
                <div className={`absolute -top-12 z-30 px-4 py-2 rounded-lg text-lg font-bold text-white shadow-lg 
                  ${lastAnswer.isCorrect ? 'bg-green-600' : 'bg-red-600'}`}>
                  {lastAnswer.text}
                  <div className={`absolute left-1/2 -translate-x-1/2 bottom-[-8px] w-0 h-0 border-x-8 border-x-transparent border-t-8 
                      ${lastAnswer.isCorrect ? 'border-t-green-600' : 'border-t-red-600'}`}></div>
                </div>
              )}

              {/* Top Cap */}
              <div className="w-20 h-8 bg-gradient-to-b from-gray-500 via-gray-600 to-gray-700 rounded-t-lg border-b-2 border-gray-400"></div>
              {/* Tube */}
              <div className={`relative w-16 h-64 rounded-md bg-gradient-to-b ${podColors[index].from} ${podColors[index].to} border-l-2 border-r-2 border-white/50 overflow-hidden shadow-inner`}>
                  {/* Inner Sheen for glass effect */}
                  <div className="absolute top-0 left-1/4 w-1/2 h-full bg-white/10 blur-sm z-10"></div>
                  
                  {/* The descending cover that hides the light */}
                  <div
                      className="absolute top-0 left-0 right-0 bg-gradient-to-b from-gray-900 to-gray-700"
                      style={{
                          height: `${calculateBarHeight(player)}%`,
                          transition: player.status === 'correct' ? 'none' : 'height 1s linear'
                      }}
                  ></div>

                  {/* Bomb Icon */}
                  <div
                    className="absolute left-1/2 -translate-x-1/2 transition-opacity duration-500 ease-in-out z-20"
                    style={{
                      top: `calc(${calculateBarHeight(player)}% - 15px)`,
                      opacity: currentPlayerIndex === index ? 1 : 0,
                    }}
                  >
                    <span className="text-3xl drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]" role="img" aria-label="bomb">💣</span>
                  </div>

                  {/* Status icon */}
                  <div className="absolute inset-0 flex items-center justify-center text-5xl z-20">
                      {player.status === 'correct' && '✅'}
                      {player.status === 'incorrect' && '❌'}
                  </div>
              </div>
              {/* Base */}
              <div className="w-24 h-10 bg-gradient-to-b from-gray-600 via-gray-700 to-gray-800 rounded-b-lg flex items-center justify-center p-2 shadow-inner">
                <p className="text-center font-bold text-sm truncate text-white">{player.name}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="w-full flex flex-col items-center justify-end z-20 space-y-4">
            <div className="flex items-center space-x-4 px-6 py-2 bg-black/50 rounded-full border border-gray-600">
                <span className="text-4xl md:text-5xl animate-pulse" role="img" aria-label="bomb timer">💣</span>
                <span className="text-4xl md:text-5xl font-mono font-bold text-red-500 tabular-nums">{timeLeft}</span>
            </div>

            <div className="w-full max-w-5xl p-4 bg-gradient-to-b from-yellow-400 via-yellow-500 to-yellow-600 rounded-lg shadow-2xl border-4 border-yellow-700">
                <div className="bg-gray-800/80 rounded-md p-4 text-center">
                    <h2 className="text-2xl md:text-4xl font-bold text-white tracking-wider">{question.question}</h2>
                </div>
            </div>
            
            <form onSubmit={handleSubmit} className="w-full max-w-2xl flex flex-col items-center pt-2 pb-4">
                <input
                    ref={inputRef}
                    type="text"
                    value={currentAnswer}
                    onChange={(e) => setCurrentAnswer(e.target.value)}
                    className="w-full text-center text-3xl p-3 rounded-lg bg-gray-900/80 border-2 border-gray-500 focus:outline-none focus:ring-4 focus:ring-cyan-500/50 focus:border-cyan-500"
                    placeholder="答えを入力"
                />
                <button type="submit" className="mt-4 px-10 py-3 text-xl font-bold rounded-lg bg-blue-600 hover:bg-blue-500 transition-colors shadow-lg">
                    解答する
                </button>
            </form>
        </div>
    </div>
  );
};

export default GameScreen;