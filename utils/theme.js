import { StyleSheet } from "react-native";

export const COLORS = {
  background: "#0B1E3B",
  card: "#132A4F",
  orange: "#FF8C42",
  text: "#FFFFFF",
  header: "#000000",
};

export const globalStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 20,
  },

  card: {
    backgroundColor: COLORS.card,
    borderWidth: 2,
    borderColor: COLORS.orange,
    borderRadius: 12,
    padding: 20,
    shadowColor: COLORS.orange,
    shadowOpacity: 0.6,
    shadowRadius: 10,
    elevation: 8,
  },

  text: {
    color: COLORS.text,
    fontFamily: "Arial",
  },

  title: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    fontFamily: "Arial",
  },

  button: {
    backgroundColor: COLORS.orange,
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 15,
  },

  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
    fontFamily: "Arial",
  },
  input: {
    borderWidth: 1,
    borderColor: "#FF8C42",
    borderRadius: 8,
    color: "#FFFFFF",
    fontSize: 20,
    fontFamily: "Arial",
    textAlign: "center",
    padding: 10,
    width: 120,
    marginBottom: 20,
  },
});
