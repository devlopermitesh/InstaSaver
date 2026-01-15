declare module 'react-native-video-controls' {
    import { Component } from 'react';
    import { ViewStyle } from 'react-native';

    export interface VideoPlayerProps {
        source: { uri: string } | number;
        navigator?: any;
        style?: ViewStyle;
        rate?: number;
        paused?: boolean;
        volume?: number;
        muted?: boolean;
        resizeMode?: 'none' | 'contain' | 'cover' | 'stretch';
        repeat?: boolean;
        onLoad?: (data: any) => void;
        onProgress?: (data: any) => void;
        onEnd?: () => void;
        onError?: (error: any) => void;
        disableFullscreen?: boolean;
        disableBack?: boolean;
        disableVolume?: boolean;
        disableTimer?: boolean;
        disableSeekbar?: boolean;
        controlTimeout?: number;
        tapAnywhereToPause?: boolean;
    }

    export default class VideoPlayer extends Component<VideoPlayerProps> { }
}