export async function detectObjects(imageUri, requiredLabel) {
  try {
    const formData = new FormData();

    formData.append("file", {
      uri: imageUri,
      name: "photo.jpg",
      type: "image/jpeg",
    });

    const response = await fetch(
      "https://detect.roboflow.com/deteccion-zmjs7/4?api_key=M9RuwfB4Il06hK13GuDp",
      {
        method: "POST",
        body: formData,
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    const result = await response.json();

    console.log("Predicciones:", result);

    if (!result.predictions) return false;

    const found = result.predictions.some(
      (p) =>
        p.class.toLowerCase() === requiredLabel.toLowerCase() &&
        p.confidence > 0.5
    );

    return found;
  } catch (error) {
    console.error("Error detectando:", error);
    return false;
  }
}
