import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { screenHeight, screenWidth } from "../../utils/Scale";
import { useEffect, useState } from "react";
import { RFValue } from "react-native-responsive-fontsize";
import { downloader } from "../../lib";
import Clipboard from "@react-native-clipboard/clipboard";
import { showError, showInfo } from "../../lib/toast";
import { navigate } from "../../utils/NavigationUtils";

const InputDownload = () => {
    const [link, setlink] = useState("")
    const [placeholder, setPlaceholder] = useState("")
    const [loading, setloading] = useState(false)
    const PLACEHOLDER_TEXT = "Paste Instagram link here";

    //type writing effect 
    useEffect(() => {
        setPlaceholder("")
        let index = 0;

        const interval = setInterval(() => {
            setPlaceholder((prev) => {
                if (index >= PLACEHOLDER_TEXT.length) {
                    clearInterval(interval);
                    return prev;
                }

                const nextValue = prev + PLACEHOLDER_TEXT[index];
                index += 1;
                return nextValue;
            });
        }, 80);

        return () => clearInterval(interval);
    }, []);

    //change paste to download button label
    const onChangeText = (e: string) => setlink(e)

    //paste the first item in user clipboard
    const onPaste = async () => {
        const text = await Clipboard.getString()
        setlink(text)
    }

    //call download button error if cookies is unable to download private video
    const onDownload = async () => {
        try {
            setloading(true)
            const response = await downloader.fetchData(link, false)
            if (response == null) {
                showInfo("Private Video", "Login with instagram", "top")
                navigate('Login')
            }
            else {
                console.log("response", response)
                navigate('ViewMedia', {
                    media: {
                        caption: response.caption,
                        has_audio: response.has_audio,
                        is_video: response.is_video,
                        display_url: response.display_url,
                        video_url: response.video_url,
                        video_duration: response.video_duration,
                        thumbnail_src: response.thumbnail_src,
                        owner: {
                            full_name: response.owner.full_name,
                            username: response.owner.username,
                            is_private: response.owner.is_private
                        }
                    }
                });

            }

        } catch (error) {
            console.log("Error", error)
            showError("Invalid Url", "check again url !", 'top')
        }
        finally {
            setloading(false)
        }

    }
    return (
        <View style={styles.container}>
            <View style={styles.inputcontainer}>
                <TextInput
                    placeholder={placeholder}
                    editable
                    maxLength={60}
                    onChangeText={text => onChangeText(text)}
                    value={link}
                    style={styles.textInput}
                />
                <TouchableOpacity style={styles.button} onPress={link ? onDownload : onPaste}>


                    <Text style={styles.buttonText}>

                        {
                            (link.length === 0) ? (
                                "Paste"
                            ) : (
                                "Download"
                            )
                        }
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    )
}
export default InputDownload;
const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        width: screenWidth,
        height: screenHeight * 0.1,
        paddingHorizontal: 16,
        paddingVertical: 5,
    },
    inputcontainer: {
        flexDirection: "row",
        width: "100%",
        height: "100%",
        alignItems: "center",
        borderRadius: 10,
        paddingHorizontal: 2,
        backgroundColor: "white",
    },
    textInput: {
        flex: 2,
        width: "100%",
        backgroundColor: "white",
        borderRadius: 10,
        fontSize: RFValue(14),
        marginHorizontal: 6,
    },
    button: {
        flex: 1,
        height: "80%",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 10,
        borderColor: "#C13584",
        backgroundColor: "#ECC0D9",
    },
    buttonText: {
        color: "#C13584",
        fontStyle: "normal",
        fontWeight: "500",
        fontSize: RFValue(18),
    }
})