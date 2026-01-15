import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../components/home/Header';
import InputDownload from '../components/home/Inputdownload';
import InfoBox from '../components/home/Infobox';


const Home = () => {
    return (
        <LinearGradient
            colors={['#cd5d9d78', '#eceffdd5']}
            start={{ x: 0, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.container}
        >
            <SafeAreaView style={{ flex: 1 }}>
                <Header />
                <InputDownload />
                <InfoBox />
            </SafeAreaView>

        </LinearGradient>
    )
}

export default Home

const styles = StyleSheet.create({
    container: {
        flex: 1,
        width: "100%",
        height: "100%",
    }
})