import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../App";
import { useNavigation } from "@react-navigation/native";
import { globalStyles } from "../utils/theme";


type NavigationProp = NativeStackNavigationProp<RootStackParamList, "Nickname">;

export default function NicknameScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [nickname, setNickname] = useState("");

  const saveNickname = async () => {
    if (nickname.length < 3) {
      alert("Ingresa 3 letras");
      return;
    }

    const nick = nickname.toUpperCase().slice(0, 3);

    const sessionId = Date.now().toString();

    await AsyncStorage.setItem("nickname", nick);
    await AsyncStorage.setItem("session_id", sessionId);

    navigation.replace("Home");
  };

    return (
    <View style={styles.container}>
      <Text style={styles.title}>Ingresa tu Nickname</Text>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          maxLength={3}
          autoCapitalize="characters"
          value={nickname}
          onChangeText={setNickname}
          placeholder="AAA"
          placeholderTextColor="#ccc"
        />
      </View>

      <TouchableOpacity style={styles.button} onPress={saveNickname}>
        <Text style={styles.buttonText}>Guardar</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20, backgroundColor: "#0A1F44" },
  title: { fontSize: 24, fontWeight: "bold", color: "white", marginBottom: 40 },
  inputContainer: { marginBottom: 30, width: "60%", alignItems: "center" },
  input: {
    borderWidth: 2,
    borderColor: "#FFA500",
    padding: 12,
    width: "100%",
    textAlign: "center",
    fontSize: 22,
    borderRadius: 10,
    color: "white",
    fontFamily: "Arial",
  },
  button: {
    backgroundColor: "#FFA500",
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 12,
  },
  buttonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
    fontFamily: "Arial",
  },
});