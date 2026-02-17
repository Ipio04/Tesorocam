import React, { useEffect, useState, useContext, useRef } from "react";
import { View, Text, Button, StyleSheet, ActivityIndicator, TouchableOpacity } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../App";
import { useNavigation } from "@react-navigation/native";
import { ScoreContext } from "../context/Scorecontext";
import { supabase } from "../lib/supabase";
import { Challenge} from "../App";
import { BackHandler } from "react-native";
import { globalStyles } from "../utils/theme";


type NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "Challenge"
>;


export default function ChallengeScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { score, setGameActive } = useContext(ScoreContext);

  const [timeLeft, setTimeLeft] = useState(120);
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [loading, setLoading] = useState(true);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setGameActive(true);
    setTimeLeft(120);
    fetchRandomChallenge();
    startTimer();

    return () => stopTimer();
  }, []);

  useEffect(() => {
    if (timeLeft <= 0) {
      finishGame();
    }
  }, [timeLeft]);

  const startTimer = () => {
    stopTimer();

    timerRef.current = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);
  };

  useEffect(() => {
    const back = BackHandler.addEventListener("hardwareBackPress", () => true);
    return () => back.remove();
  }, []);

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const fetchRandomChallenge = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("challenges")
      .select("*");

    if (error || !data || data.length === 0) {
      console.log("Error cargando retos:", error);
      setLoading(false);
      return;
    }

    const random = data[Math.floor(Math.random() * data.length)];

    setChallenge(random);
    setLoading(false);
  };

  const finishGame = () => {
    stopTimer();
    setGameActive(false);
    setTimeout(() => {
      navigation.replace("GameOver");
    }, 0);
  };

  const formatTime = () => {
    const min = Math.floor(timeLeft / 60);
    const sec = timeLeft % 60;
    return `${min}:${sec < 10 ? "0" : ""}${sec}`;
  };

  if (loading || !challenge) {
    return (
      <View style={globalStyles.container}>
        <ActivityIndicator size="large" color="#fff" />
        <Text style={globalStyles.text}>Cargando reto...</Text>
      </View>
    );
  }

  return (
    <View style={globalStyles.container}>
      <View style={globalStyles.card}>
        <Text style={globalStyles.title}>⏱ {formatTime()}</Text>
        <Text style={globalStyles.text}>Puntos: {score}</Text>
        <Text style={globalStyles.text}>{challenge.title}</Text>
      </View>

      <TouchableOpacity
        style={globalStyles.button}
        onPress={() =>
          navigation.navigate("Camera", { challenge: challenge })
        }
      >
        <Text style={globalStyles.buttonText}>Abrir cámara</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  timer: {
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 20,
    color: "white"
  },

  score: {
    fontSize: 24,
    marginBottom: 20,
    color: "white"
  },

  challenge: {
    fontSize: 22,
    textAlign: "center",
    marginBottom: 20,
    color: "white",
  },
});