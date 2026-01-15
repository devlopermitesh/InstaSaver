

import React, { useEffect } from 'react';
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Linking,
  Alert,
} from 'react-native';
import Navigation from './navigation/Navigation';
import Toast from 'react-native-toast-message';
import { initCollectionDB } from './lib';

function App(): React.JSX.Element {
  useEffect(() => {
    // 1. Jab app band tha aur share se khula (cold start)
    const getInitialUrl = async () => {
      const url = await Linking.getInitialURL();
      if (url) {
        console.log('Cold start se link mila:', url);
        handleSharedLink(url);
      }
    };

    getInitialUrl();

    // 2. Jab app already open hai aur background se share aaya
    const subscription = Linking.addEventListener('url', (event) => {
      console.log('App open tha, link mila:', event.url);
      handleSharedLink(event.url);
    });

    // Cleanup
    return () => subscription.remove();
  }, []);

  const handleSharedLink = (url: string) => {
    // Ye function link ko process karega
    if (url && url.includes('instagram.com')) {
      Alert.alert('Instagram link mila!\n' + url);
      // Yahan tera download logic call kar dena
      startDownload(url);
    } else {
      Alert.alert('Valid Instagram link nahi hai');
    }
  };

  const startDownload = (sharedUrl: string) => {
    // Yahan server pe bhej ya direct scrape kar
    console.log('Download start kar rahe hain:', sharedUrl);
  };
  //Intialize Db 
  useEffect(() => {
    (async () => {
      await initCollectionDB()
    })()
  })

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar />
      <Navigation />
      <Toast />

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: "white"
  },
});

export default App;