import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

export type Player = {
  id: string;
  name: string;
  jerseyNumber: string;
  totalPaid: number;
  balance: number;
  totalAmount: number;
  hasJerseyUp: boolean;
  hasJerseyDown: boolean;
};

type AddPlayerPayload = {
  name: string;
  jerseyNumber: string;
  deposit: number;
  totalAmount: number;
  hasJerseyUp: boolean;
  hasJerseyDown: boolean;
};

type PlayerContextType = {
  players: Player[];
  addPlayer: (payload: AddPlayerPayload) => void;
  addPayment: (id: string, amount: number) => void;
  deletePlayer: (id: string) => void;
  editPlayer: (
    id: string,
    name: string,
    jerseyNumber: string,
    deposit: number,
  ) => void;
  isLoaded: boolean;
};

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

const STORAGE_KEY = "jersey-payment-tracker-players";

export const PlayerProvider = ({ children }: { children: React.ReactNode }) => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const loadPlayers = async () => {
      try {
        const savedPlayers = await AsyncStorage.getItem(STORAGE_KEY);

        if (savedPlayers) {
          setPlayers(JSON.parse(savedPlayers));
        }
      } catch (error) {
        console.log("Failed to load players:", error);
      } finally {
        setIsLoaded(true);
      }
    };

    loadPlayers();
  }, []);

  useEffect(() => {
    if (!isLoaded) return;

    const savePlayers = async () => {
      try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(players));
      } catch (error) {
        console.log("Failed to save players:", error);
      }
    };

    savePlayers();
  }, [players, isLoaded]);

  const addPlayer = ({
    name,
    jerseyNumber,
    deposit,
    totalAmount,
    hasJerseyUp,
    hasJerseyDown,
  }: AddPlayerPayload) => {
    const safeTotalAmount = Math.max(totalAmount, 0);
    const safeDeposit = Math.min(Math.max(deposit, 0), safeTotalAmount);

    const newPlayer: Player = {
      id: Date.now().toString(),
      name: name.trim(),
      jerseyNumber: jerseyNumber.trim(),
      totalPaid: safeDeposit,
      balance: safeTotalAmount - safeDeposit,
      totalAmount: safeTotalAmount,
      hasJerseyUp,
      hasJerseyDown,
    };

    setPlayers((prev) => [...prev, newPlayer]);
  };

  const addPayment = (id: string, amount: number) => {
    setPlayers((prev) =>
      prev.map((player) => {
        if (player.id !== id) return player;

        const safeAmount = Math.min(Math.max(amount, 0), player.balance);

        return {
          ...player,
          totalPaid: player.totalPaid + safeAmount,
          balance: player.balance - safeAmount,
        };
      }),
    );
  };

  const deletePlayer = (id: string) => {
    setPlayers((prev) => prev.filter((player) => player.id !== id));
  };

  const editPlayer = (
    id: string,
    name: string,
    jerseyNumber: string,
    deposit: number,
  ) => {
    setPlayers((prev) =>
      prev.map((player) => {
        if (player.id !== id) return player;

        const safeDeposit = Math.min(Math.max(deposit, 0), player.totalAmount);

        return {
          ...player,
          name: name.trim(),
          jerseyNumber: jerseyNumber.trim(),
          totalPaid: safeDeposit,
          balance: player.totalAmount - safeDeposit,
        };
      }),
    );
  };

  return (
    <PlayerContext.Provider
      value={{
        players,
        addPlayer,
        addPayment,
        deletePlayer,
        editPlayer,
        isLoaded,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
};

export const usePlayers = () => {
  const context = useContext(PlayerContext);

  if (!context) {
    throw new Error("usePlayers must be used inside PlayerProvider");
  }

  return context;
};
