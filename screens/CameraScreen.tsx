import React, { useEffect, useRef, useState, useContext } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert,} from "react-native";
import { CameraView, useCameraPermissions, useMicrophonePermissions,} from "expo-camera";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../App";
import { ScoreContext } from "../context/Scorecontext";


type Props = NativeStackScreenProps<RootStackParamList, "Camera">;

export default function CameraScreen({ navigation, route }: Props) {
  const { challenge } = route.params;
  const { gameActive } = useContext(ScoreContext);

  const [permission, requestPermission] = useCameraPermissions();
  const [micPermission, requestMicPermission] = useMicrophonePermissions();

  const [cameraMode, setCameraMode] = useState<"picture" | "video">("picture");
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [recording, setRecording] = useState(false);
  const [loading, setLoading] = useState(false);
  const [seconds, setSeconds] = useState(0);

  const cameraRef = useRef<any>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    requestPermission();
    requestMicPermission();

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  if (!permission?.granted || !micPermission?.granted) return <View />;

  
  const checkGame = () => {
    if (!gameActive) {
      Alert.alert("Tiempo terminado");
      navigation.replace("GameOver");
      return false;
    }
    return true;
  };

 //Fotos

  const takePhoto = async () => {
    if (!checkGame()) return;
    if (!cameraRef.current || !isCameraReady || recording) return;

    try {
      setLoading(true);
      const photo = await cameraRef.current.takePictureAsync({
        skipProcessing: true,
      });

      if (!checkGame()) return;

      navigation.navigate("Result", {
        mediaUri: photo.uri,
        type: "photo",
        challenge,
      });
    } catch (error) {
      console.log("Error foto:", error);
    } finally {
      setLoading(false);
    }
  };

  
  // videos
  
  const startRecording = async () => {
    if (!checkGame()) return;
    if (!cameraRef.current || !isCameraReady || recording) return;

    try {
      setRecording(true);
      setSeconds(0);

      intervalRef.current = setInterval(() => {
        setSeconds(prev => prev + 1);
      }, 1000);

      const video = await cameraRef.current.recordAsync({
        maxDuration: 15,
      });

      if (intervalRef.current) clearInterval(intervalRef.current);
      setRecording(false);

      if (!checkGame()) return;

      if (video?.uri) {
        navigation.navigate("Result", {
          mediaUri: video.uri,
          type: "video",
          challenge,
        });
      }
    } catch (error) {
      console.log("Error video:", error);
      setRecording(false);
    }
  };

  const stopRecording = () => {
    if (!cameraRef.current) return;

    if (intervalRef.current) clearInterval(intervalRef.current);

    setRecording(false);
    cameraRef.current.stopRecording();
  };

  const handleCapture = () => {
    if (cameraMode === "picture") {
      takePhoto();
    } else {
      recording ? stopRecording() : startRecording();
    }
  };

  return (
    <View style={styles.container}>
      <CameraView
        style={styles.camera}
        facing="back"
        ref={cameraRef}
        mode={cameraMode}
        onCameraReady={() => setIsCameraReady(true)}
      />

      {recording && (
        <View style={styles.recordingIndicator}>
          <Text style={styles.recordingText}>
            🔴 Grabando... {seconds}s
          </Text>
        </View>
      )}

      {loading && (
        <ActivityIndicator
          size="large"
          color="white"
          style={styles.loading}
        />
      )}

      <View style={styles.modeSelector}>
        <TouchableOpacity onPress={() => setCameraMode("picture")}>
          <Text
            style={[
              styles.modeText,
              cameraMode === "picture" && styles.activeMode,
            ]}
          >
            FOTO
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setCameraMode("video")}>
          <Text
            style={[
              styles.modeText,
              cameraMode === "video" && styles.activeMode,
            ]}
          >
            VIDEO
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.controls}>
        <TouchableOpacity
          style={[
            styles.captureButton,
            cameraMode === "video" &&
              recording &&
              styles.recordingButton,
          ]}
          onPress={handleCapture}
        />
      </View>
    </View>
    
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  camera: { flex: 1 },

  loading: {
    position: "absolute",
    top: "50%",
    alignSelf: "center",
  },

  recordingIndicator: {
    position: "absolute",
    top: 50,
    alignSelf: "center",
    backgroundColor: "rgba(0,0,0,0.6)",
    padding: 10,
    borderRadius: 10,
  },

  recordingText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },

  modeSelector: {
    position: "absolute",
    bottom: 120,
    width: "100%",
    flexDirection: "row",
    justifyContent: "center",
    gap: 40,
  },

  modeText: {
    color: "white",
    fontSize: 16,
    opacity: 0.5,
  },

  activeMode: {
    opacity: 1,
    fontWeight: "bold",
  },

  controls: {
    position: "absolute",
    bottom: 40,
    width: "100%",
    alignItems: "center",
  },

  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "white",
  },

  recordingButton: {
    backgroundColor: "red",
  },
});
