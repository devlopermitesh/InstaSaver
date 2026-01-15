import { ScrollView, StyleSheet, Text, View } from 'react-native'
import React from 'react'
import ImageView from '../components/ViewFile/ImageView';
import InstagramReelVideo from '../components/ViewFile/VideoView';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamAppList } from '../navigation/AppStack';
export interface InstaMediaProps {
    caption: string;
    has_audio: boolean | null;
    is_video: boolean;

    video_url: string | null;
    video_duration: number | null;

    thumbnail_src: string;
    display_url: string;

    owner: {
        full_name: string;
        username: string;
        is_private: boolean;
    };
}

type ViewMediaRouteProp = RouteProp<RootStackParamAppList, 'ViewMedia'>;


type Props = {
    route: ViewMediaRouteProp;
    navigation: any;
};

const ViewFile = ({ route }: Props) => {
    const { caption, has_audio, is_video, owner, thumbnail_src, video_duration, video_url } = route.params.media;

    return (
        <ScrollView style={styles.container}>
            {
                (video_url) ? <InstagramReelVideo
                    video_url={video_url}
                    caption={caption}
                    thumbnail_src={thumbnail_src}
                    video_duration={video_duration}
                    has_audio={has_audio}
                    owner={owner}
                /> : <ImageView />
            }
        </ScrollView>
    )
}

export default ViewFile

const styles = StyleSheet.create({
    container: {
        flex: 1,
    }
})