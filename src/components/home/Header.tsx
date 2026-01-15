import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { RFValue } from "react-native-responsive-fontsize";
import { screenHeight, screenWidth } from "../../utils/Scale";
import Feather from "react-native-vector-icons/Feather";
const Header = () => {
    return (
        <View style={[styles.containerHeader]}>
            <Text style={styles.text}>
                Instasave
            </Text>
            <TouchableOpacity>
                <Feather name="menu" size={Math.round(RFValue(24))} color="#000" />
            </TouchableOpacity>
        </View>

    )
}
export default Header;
const styles = StyleSheet.create({
    containerHeader: {
        flexDirection: 'row',
        width: screenWidth,
        height: screenHeight * 0.1,
        paddingVertical: 10,
        alignItems: 'center',
        justifyContent: "space-between",
        paddingHorizontal: 16,
    },
    text: {
        color: "#CD5D9D",
        fontWeight: "700",
        fontFamily: 'AveriaSerifLibre-Regular', fontSize: RFValue(20),

    }
})