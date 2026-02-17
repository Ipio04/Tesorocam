import React, { useContext, useEffect, useState, useCallback } from "react";
import { View, Image, StyleSheet, TouchableOpacity, Text, ActivityIndicator } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../App";
import { Video, ResizeMode } from "expo-av";
import { ScoreContext } from "../context/Scorecontext";
import { supabase } from "../lib/supabase";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { detectObjects } from "../utils/detectObjects";
import { getVideoFrame } from "../utils/getVideoFrame";
import { globalStyles } from "../utils/theme";

type Props = NativeStackScreenProps<RootStackParamList, "Result">;

export default function ResultScreen({ route, navigation }: Props) {
  const { mediaUri, type, challenge } = route.params;
  const { addPoints, gameActive } = useContext(ScoreContext);

  const [isValid, setIsValid] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pointsEarned, setPointsEarned] = useState(0)
 
  useEffect(() => {
    processResult();
  }, []);

  useEffect(() => {
    let errorTimer: NodeJS.Timeout | null = null;

    if (error) {
      errorTimer = setTimeout(() => {
        if (gameActive) {
          navigation.replace("GameOver");
        }
      }, 4000);
    }

    return () => {
      if (errorTimer) clearTimeout(errorTimer);
    };
  }, [error, gameActive, navigation]);



  const processResult = async () => {

    if (!gameActive) {
    navigation.replace("GameOver");
    return;
  }

  try {

    const nickname = await getNickname();
   
    let imageForAI = mediaUri;

        if (type === "video") {
          const frame = await getVideoFrame(mediaUri);
          if (!frame) {
            setError("Error procesando video");
            setLoading(false);
            return;
          }
          imageForAI = frame;
        }

        const valid = await detectObjects(imageForAI, challenge.required_label);

        if (!valid) {
          setError("❌ Objeto incorrecto\nFinalizando partida");

          const timer= setTimeout(() => {
             if (gameActive) navigation.replace("GameOver");
          });
          
          return () => clearTimeout(timer);
        }

    const mediaUrl = await uploadMedia(nickname);
    if (!mediaUrl) {
      setError("Error subiendo el archivo");
      return;
    }

    if (!gameActive) {
        navigation.replace("GameOver");
        return;
      }
    

    const points = challenge?.points ?? 10;

    const saved = await saveSubmission(mediaUrl, nickname, points);
    if (!saved) {
      setError("Error guardando el reto");
      return;
    }

    const scoreUpdated = await updateUserScore(nickname, points);
    if (!scoreUpdated) {
      setError("Error actualizando puntaje");
      return;
    }

    if (!gameActive) {
        navigation.replace("GameOver");
        return;
      }
    
    addPoints(points);

    setPointsEarned(points);
    setIsValid(true);

  } catch (err) {
    console.log("Error procesando resultado:", err);
    setError("Ocurrió un error inesperado");

    setTimeout(() => {
      navigation.replace("GameOver");
    }, 4000);
  } finally {
    setLoading(false);
  }
};



  const getNickname = async () => {
    const stored = await AsyncStorage.getItem("nickname");
    return stored || "AAA";
  };

  const uploadMedia = async (nickname: string) => {
  try {
    const fileExt = mediaUri.split(".").pop();
    const filePath = `${nickname}/${Date.now()}.${fileExt}`;

    const file = {
      uri: mediaUri,
      name: filePath,
      type: type === "video" ? "video/mp4" : "image/jpeg",
    };

    const { error } = await supabase.storage
      .from("challenge-media")
      .upload(filePath, file as any);

    if (error) {
      console.log("Error subiendo:", error);
      return null;
    }

    const { data } = supabase.storage
      .from("challenge-media")
      .getPublicUrl(filePath);

    return data.publicUrl;
  } catch (err) {
    console.log("Upload error:", err);
    return null;
  }
};


  const saveSubmission = async (
    mediaUrl: string,
    nickname: string,
    points: number
  ) => {
    const { error } = await supabase.from("submissions").insert([
      {
        nickname,
        challenge_id: challenge.id,
        media_url: mediaUrl,
        media_type: type,
        is_valid: true,
        points,
      },
    ]);

    if (error) {
      console.log("Error guardando submission:", error);
      return false;
    }

    return true;
  };

  


  const updateUserScore = async (nickname: string, points: number) => {

    const sessionId = await AsyncStorage.getItem("session_id");

    if (!sessionId) return false;
 
  const { data: existingUser, error: fetchError } = await supabase
    .from("scores")
    .select("*")
    .eq("user_id", sessionId)
    .single();

  if (fetchError && fetchError.code !== "PGRST116") {
    console.log("Error buscando usuario:", fetchError);
    return false;
  }

  
  if (existingUser) {
    const { error: updateError } = await supabase
      .from("scores")
      .update({
        total_points: existingUser.total_points + points,
      })
      .eq("user_id", sessionId);

    if (updateError) {
      console.log("Error actualizando score:", updateError);
      return false;
    }
  } else {
    
    const { error: insertError } = await supabase
      .from("scores")
      .insert([
        {
          user_id: sessionId,
          nickname: nickname,
          total_points: points,
        },
      ]);

    if (insertError) {
      console.log("Error insertando score:", insertError);
      return false;
    }
  }

  return true;
};

  

  return (
    <View style={globalStyles.container}>
      <View style={globalStyles.card}>
        {type === "photo" ? (
          <Image source={{ uri: mediaUri }} style={styles.media} />
        ) : (
          <Video
            source={{ uri: mediaUri }}
            style={styles.media}
            useNativeControls
            resizeMode={ResizeMode.CONTAIN}
            shouldPlay
          />
        )}

        {loading && (
          <View style={styles.feedback}>
            <ActivityIndicator size="large" color="#FFA500" />
            <Text style={globalStyles.text}>Procesando...</Text>
          </View>
        )}

        {isValid && <Text style={{ ...globalStyles.text, color: "lime", marginTop: 20 }}>✅ Reto completado</Text>}
        {error && <Text style={{ ...globalStyles.text, color: "red", marginTop: 20 }}>{error}</Text>}
      </View>

      {!loading && !error && (
        <TouchableOpacity
          style={globalStyles.button}
          onPress={() => navigation.navigate("Challenge")}
        >
          <Text style={globalStyles.buttonText}>Nuevo reto</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
  media: { 
    width: "100%",
     height: 400 },
  success: {
    marginTop: 20,
    color: "green",
    fontSize: 18,
    fontWeight: "bold",
  },
  error: {
    marginTop: 20,
    color: "red",
    fontSize: 16,
  },
  feedback: {
    marginTop: 20,
    alignItems: "center",
  },
});
