import React, { createContext, useState } from "react";

type ScoreContextType = {
  score: number;
  addPoints: (points: number) => void;
  resetScore: () => void;
  gameActive: boolean;
  setGameActive: (value: boolean) => void;
  
};

export const ScoreContext = createContext<ScoreContextType>({
  score: 0,
  addPoints: () => {},
  resetScore: () => {},
  gameActive: true,
  setGameActive: () => {},
});

export const ScoreProvider = ({ children }: any) => {
  const [score, setScore] = useState(0);
  const [gameActive, setGameActive] = useState(true);

  const addPoints = (points: number) => {
    setScore((prev) => prev + points);
  };

  const resetScore = () => {
    setScore(0);
    setGameActive(false);
  };

  const startGame = () => {
  setGameActive(true);
};

  return (
    <ScoreContext.Provider value={{ score, addPoints, resetScore, gameActive, setGameActive, }}>
      {children}
    </ScoreContext.Provider>
  );
};
