import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import HomeScreen from "./screens/HomeScreen";
import ChallengeScreen from "./screens/ChallengeScreen";
import CameraScreen from "./screens/CameraScreen";
import ResultScreen from "./screens/ResultScreen";
import { ScoreProvider } from "./context/Scorecontext";
import NicknameScreen from "./screens/NicknameScreen";
import GameOverScreen from "./screens/GameOverScreen";

export type RootStackParamList = {
   Home: undefined;
    Challenge: undefined;
    Camera: { challenge: Challenge };
    Result: {
      mediaUri: string;
      type: "photo" | "video";
      challenge: Challenge;
  };
    Nickname: undefined;
    GameOver: undefined;
};

export type Challenge = {
  id: string;
  title: string;
  points: number;
  required_label: string;
};


const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <ScoreProvider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Nickname"
          screenOptions={{
           headerStyle: {
              backgroundColor: "#000",
            },
            headerTintColor: "#fff",
            headerTitleStyle: {
              fontWeight: "bold",
            },
            headerBackVisible: false,      
            gestureEnabled: false,  
            animation: "fade",     
          }}>
          <Stack.Screen name="Nickname" component={NicknameScreen} />
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="Challenge" component={ChallengeScreen} />
          <Stack.Screen name="Camera" component={CameraScreen} />
          <Stack.Screen name="Result" component={ResultScreen} />
          <Stack.Screen name="GameOver" component={GameOverScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </ScoreProvider>
  );
}