import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { RFValue } from "react-native-responsive-fontsize";
import FontAwesome from "react-native-vector-icons/FontAwesome";

interface ImageIconProps {
    icon: "telegram" | "send" | "link";
    text: string;
    haveNext?: boolean; // Optional, defaults to false
    styleIcon?: object; // For extra icon styles
}

const ImageIcon: React.FC<ImageIconProps> = ({
    icon,
    text,
    haveNext = false,
    styleIcon,
}) => {
    return (
        <View style={styles.iconWrapper}>
            <View style={styles.imageWrapper}>
                {/* Main Icon */}
                <View style={{ width: 40, height: 40, justifyContent: "center", alignItems: "center", borderRadius: 50, backgroundColor: "#ECC0D9" }}>
                    <FontAwesome
                        name={icon}
                        size={RFValue(20)}
                        color="#C13584"
                        style={[styles.icon, styleIcon]}
                    />
                </View>


                {/* Arrow if haveNext is true */}
                {haveNext && (
                    <FontAwesome
                        name="long-arrow-right"
                        size={RFValue(25)}
                        color="#C13584"
                        style={styles.arrow}
                    />
                )}
            </View>

            {/* Text below the icon */}
            <Text style={styles.text}>{text}</Text>
        </View>
    );
};

export default ImageIcon;

const styles = StyleSheet.create({
    iconWrapper: {
        alignItems: "center",
        justifyContent: "center",
        padding: 10,
    },
    imageWrapper: {
        position: "relative",
        marginBottom: 8,
    },
    icon: {
        // Base styles for main icon (if needed)
    },
    arrow: {
        position: "absolute",
        right: -25,           // Moves arrow to the right of the main icon
        top: "50%",
        marginTop: -10,
    },
    text: {
        fontSize: RFValue(14),
        color: "#333",
        fontWeight: "500",
        textAlign: "center",
    },
});