import React, { useState, useEffect, useContext} from "react";
import { View, Text,TouchableOpacity, FlatList, Image, StyleSheet } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import { RootStackParamList } from "../App";
import { supabase } from "../lib/supabase";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { globalStyles } from "../utils/theme";
import { ScoreContext } from "../context/Scorecontext";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "Home">;

export default function HomeScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [showTopScores, setShowTopScores] = useState(false);
  const [topScores, setTopScores] = useState<{ user_id: string; nickname: string; total_points: number }[]>([]);
  const [nickname, setNickname] = useState('');
  const { gameActive, setGameActive } = useContext(ScoreContext);


  useEffect(() => {
  const loadNick = async () => {
    const nick = await AsyncStorage.getItem("nickname");
    setNickname(nick || "AAA");
  };

    loadNick();
  }, []);
 



  const fetchTopScores = async () => {
    const { data, error } = await supabase
      .from("scores")
      .select("*")
      .order("total_points", { ascending: false })
      .limit(5);

    if (error) {
      console.log("Error fetching top scores:", error);
      return;
    }

    setTopScores(data);
  };

  const toggleTopScores = () => {
    if (!showTopScores) fetchTopScores(); 
    setShowTopScores(!showTopScores);
  };

  


  return (
    <View style={globalStyles.container}>
      <View style={globalStyles.card}>
        <Text style={globalStyles.title}>Búsqueda del All Piece</Text>
        <Image
          source={require("../assets/strawhats.gif")} 
          style={styles.gif}
        />
        <Text style={globalStyles.text}>Jugador: {nickname}</Text>
      </View>

      <TouchableOpacity style={globalStyles.button} onPress={toggleTopScores}>
        <Text style={globalStyles.buttonText}>
          {showTopScores ? "Ocultar Top 5" : "Ver Top 5"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={globalStyles.button} onPress={() => navigation.navigate("Nickname")}>
        <Text style={globalStyles.buttonText}>Cambiar jugador</Text>
      </TouchableOpacity>

      {showTopScores && (
        <FlatList
          style={{ width: "100%", marginVertical: 10 }}
          data={topScores}
          keyExtractor={(item) => item.user_id}
          renderItem={({ item, index }) => (
            <Text style={{ ...globalStyles.text, fontSize: 18, marginVertical: 2 }}>
              {index + 1}. {item.nickname} - {item.total_points} pts
            </Text>
          )}
        />
      )}

      <TouchableOpacity style={globalStyles.button} onPress={() => navigation.navigate("Challenge")}>
        <Text style={globalStyles.buttonText}>Comenzar</Text>
      </TouchableOpacity>
    </View>
  );
}
const styles = StyleSheet.create({
  gif: {
    width: 150,
    height: 150,
    marginBottom: 20,
  },
});