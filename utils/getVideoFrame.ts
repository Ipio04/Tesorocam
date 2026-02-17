import * as VideoThumbnails from "expo-video-thumbnails";

export async function getVideoFrame(videoUri: string): Promise<string | null> {
  try {
    const { uri } = await VideoThumbnails.getThumbnailAsync(videoUri, {
      time: 2000, 
    });

    return uri;
  } catch (e) {
    console.log("Error obteniendo frame:", e);
    return null;
  }
}
