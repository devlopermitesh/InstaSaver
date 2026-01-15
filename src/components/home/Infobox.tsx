import React from "react";
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Dimensions,
} from "react-native";
import { RFValue } from "react-native-responsive-fontsize";
import ImageIcon from "./ImageIcon";
import LinearGradient from "react-native-linear-gradient";
import { navigate } from "../../utils/NavigationUtils";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

const InfoBox = () => {
    return (
        <View style={styles.container}>
            <LinearGradient
                colors={["#FCE8F4", "#E8EAFD"]} // Soft pink to light purple gradient background
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.gradientBackground}
            >
                <View style={styles.contentContainer}>
                    {/* Title */}
                    <Text style={styles.title}>Easy to Download</Text>

                    {/* Icon Flow */}
                    <View style={styles.iconRow}>
                        <ImageIcon icon="send" haveNext={true} text="Tap Share" />
                        <ImageIcon icon="link" haveNext={true} text="Copy Link" />
                        <ImageIcon icon="telegram" haveNext={false} text="Download" />
                    </View>

                    {/* Call to Action Button */}
                    <TouchableOpacity activeOpacity={0.8} onPress={() => navigate("Login")} style={styles.button}>
                        <LinearGradient
                            colors={["#C13584", "#8B46C9", "#5851DB"]} // Beautiful Instagram-like gradient
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.gradientButton}
                        >
                            <Text style={styles.buttonText}>
                                Open Instagram & Copy Link
                            </Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </LinearGradient>
        </View>
    );
};

export default InfoBox;

const styles = StyleSheet.create({
    container: {
        width: screenWidth,
        paddingHorizontal: 20,
        paddingVertical: 20,
    },
    gradientBackground: {
        borderRadius: 20,
        overflow: "hidden",
        elevation: 8,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
    },
    contentContainer: {
        paddingVertical: 30,
        paddingHorizontal: 20,
        alignItems: "center",
        justifyContent: "center",
    },
    title: {
        fontSize: RFValue(20),
        fontWeight: "800",
        color: "#2D1B4E",
        marginBottom: 20,
        letterSpacing: 0.5,
    },
    iconRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
        paddingHorizontal: 10,
        marginBottom: 30,
    },
    button: {
        width: "90%",
        borderRadius: 10,
        overflow: "hidden",
        elevation: 6,
        shadowColor: "#C13584",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
    },
    gradientButton: {
        paddingVertical: 14,
        paddingHorizontal: 14,
        alignItems: "center",
        justifyContent: "center",
    },
    buttonText: {
        color: "#FFFFFF",
        fontSize: RFValue(15),
        fontWeight: "700",
        letterSpacing: 0.8,
    },
});