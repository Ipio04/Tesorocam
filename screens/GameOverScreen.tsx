import React, { useContext } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../App";
import { useNavigation } from "@react-navigation/native";
import { ScoreContext } from "../context/Scorecontext";
import { globalStyles } from "../utils/theme";

type NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "GameOver"
>;

export default function GameOverScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { score, resetScore } = useContext(ScoreContext);
  const { gameActive, setGameActive } = useContext(ScoreContext);

  const playAgain = () => {
    resetScore();
    navigation.replace("Challenge");
  };

  const goHome = () => {
    resetScore();
    setGameActive(false);
    navigation.replace("Home");
  };

  return (
    <View style={globalStyles.container}>
      <View style={globalStyles.card}>
        <Text style={globalStyles.title}>Tiempo terminado / Objetivo fallido</Text>
        <Text style={globalStyles.text}>No lograste completar el objetivo</Text>
        <Text style={globalStyles.text}>Puntaje obtenido: {score}</Text>
      </View>

      <TouchableOpacity style={globalStyles.button} onPress={playAgain}>
        <Text style={globalStyles.buttonText}>Volver a jugar</Text>
      </TouchableOpacity>

      <TouchableOpacity style={globalStyles.button} onPress={goHome}>
        <Text style={globalStyles.buttonText}>Ir al inicio</Text>
      </TouchableOpacity>
    </View>
  );
}

