import React, { useState, useMemo } from 'react';
import { Player } from '../types';
import { NUM_PLAYERS } from '../constants';

interface LobbyProps {
  onGameStart: (players: Player[]) => void;
  initialPlayers: Player[];
  error: string | null;
}

const Lobby: React.FC<LobbyProps> = ({ onGameStart, initialPlayers, error }) => {
  const [players, setPlayers] = useState<Player[]>(initialPlayers);

  const handleNameChange = (id: number, name: string) => {
    setPlayers(players.map(p => (p.id === id ? { ...p, name } : p)));
  };

  const allPlayersReady = useMemo(() => {
    return players.every(p => p.name.trim() !== '');
  }, [players]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (allPlayersReady) {
      onGameStart(players);
    }
  };
  
  const qrCodeUrl = useMemo(() => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    // Using a public QR code generator API
    return `https://api.qrserver.com/v1/create-qr-code/?size=96x96&data=${encodeURIComponent(url)}`;
  }, []);

  return (
    <div className="w-full max-w-6xl mx-auto p-8 bg-black bg-opacity-70 rounded-2xl shadow-2xl border border-gray-700">
      <h1 className="text-5xl font-bold text-center mb-2 text-cyan-400" style={{ fontFamily: "'M PLUS Rounded 1c', sans-serif" }}>5ボンバークイズ</h1>
      <p className="text-center text-gray-300 mb-2">各端末でQRコードを読み取って参加！</p>
      <p className="text-center text-xs text-gray-500 mb-8">（※デモのため、プレイヤー名はこの画面で入力してください）</p>
      
      {error && (
        <div className="bg-red-500/50 border border-red-700 text-white px-4 py-3 rounded-lg relative mb-6" role="alert">
          <strong className="font-bold">エラー: </strong>
          <span className="block sm:inline">{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
        {Array.from({ length: NUM_PLAYERS }).map((_, i) => (
          <div key={i} className="flex flex-col items-center p-4 bg-gray-800 rounded-lg border border-gray-600">
            <p className="font-bold mb-2 text-lg">プレイヤー {i + 1}</p>
            <div className="p-2 bg-white rounded-md mb-4">
              <img src={qrCodeUrl} alt="QR Code" className="w-24 h-24" />
            </div>
            <input
              type="text"
              placeholder="名前を入力"
              value={players[i]?.name || ''}
              onChange={(e) => handleNameChange(i + 1, e.target.value)}
              className="w-full p-2 rounded-md bg-gray-700 text-white text-center border border-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-400"
            />
          </div>
        ))}
      </div>
      <form onSubmit={handleSubmit} className="text-center">
        <button
          type="submit"
          disabled={!allPlayersReady}
          className="px-12 py-4 text-2xl font-bold rounded-lg transition-all duration-300 ease-in-out
                     bg-cyan-500 hover:bg-cyan-400 text-white
                     disabled:bg-gray-600 disabled:text-gray-400 disabled:cursor-not-allowed
                     shadow-lg hover:shadow-cyan-500/50 transform hover:scale-105 disabled:transform-none"
        >
          ゲーム開始！
        </button>
      </form>
    </div>
  );
};

export default Lobby;
