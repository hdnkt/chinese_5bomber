
import React from 'react';
import { Question } from '../types';

interface ResultScreenProps {
  success: boolean;
  question: Question;
  onPlayAgain: () => void;
  onBackToLobby: () => void;
}

const ResultScreen: React.FC<ResultScreenProps> = ({ success, question, onPlayAgain, onBackToLobby }) => {
  return (
    <div className={`w-full max-w-4xl mx-auto p-8 rounded-2xl shadow-2xl border-2 ${success ? 'border-yellow-400 bg-green-900/50' : 'border-red-600 bg-red-900/50'} text-white`}>
      <div className="text-center">
        {success ? (
          <h1 className="text-8xl font-bold text-yellow-300 animate-pulse">CLEAR!</h1>
        ) : (
          <h1 className="text-8xl font-bold text-red-500">FAILED...</h1>
        )}
        <p className="text-2xl mt-4 mb-8">{success ? 'おめでとうございます！' : '残念、また挑戦しよう！'}</p>
      </div>

      <div className="p-6 bg-black/40 rounded-lg mb-8">
        <h2 className="text-xl font-bold mb-2">問題:</h2>
        <p className="text-2xl text-cyan-300">{question.question}</p>
        <h3 className="text-xl font-bold mt-4 mb-2">正解リスト:</h3>
        <div className="flex flex-wrap gap-2 text-lg">
          {question.answers.slice(0, 15).map((ans, i) => (
            <span key={i} className="px-3 py-1 bg-gray-700 rounded-md">{ans}</span>
          ))}
        </div>
      </div>
      
      <div className="flex justify-center gap-4">
        <button
          onClick={onPlayAgain}
          className="px-8 py-3 text-xl font-bold rounded-lg transition-all duration-300 ease-in-out bg-blue-600 hover:bg-blue-500 text-white shadow-lg hover:shadow-blue-500/50"
        >
          もう一度プレイ
        </button>
        <button
          onClick={onBackToLobby}
          className="px-8 py-3 text-xl font-bold rounded-lg transition-all duration-300 ease-in-out bg-gray-600 hover:bg-gray-500 text-white shadow-lg"
        >
          ロビーに戻る
        </button>
      </div>
    </div>
  );
};

export default ResultScreen;
