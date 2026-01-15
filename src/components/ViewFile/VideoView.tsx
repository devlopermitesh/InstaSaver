import { StyleSheet, Text, View, TouchableOpacity, Dimensions, Pressable, Alert } from 'react-native'
import React, { useState, useRef, useEffect } from 'react'
import Video, { VideoRef } from 'react-native-video'
import Icon from 'react-native-vector-icons/Ionicons'
import LinearGradient from 'react-native-linear-gradient'
import { fileManager, shareManager } from '../../lib'
import MediaSaveService from '../../services/MediaSaveService'

const { width, height } = Dimensions.get('window')

interface VideoProps {
    caption: string;
    video_url: string | null;
    video_duration: number | null;
    has_audio: boolean | null;
    thumbnail_src: string;
    owner: {
        full_name: string;
        username: string;
        is_private: boolean;
    };
}

const InstagramReelVideo: React.FC<VideoProps> = ({
    caption,
    video_url,
    video_duration,
    has_audio,
    thumbnail_src,
    owner
}) => {
    const videoRef = useRef<VideoRef>(null)
    const [paused, setPaused] = useState(false)
    const [muted, setMuted] = useState(false)
    const [currentTime, setCurrentTime] = useState(0)
    const [duration, setDuration] = useState(video_duration || 0)

    const togglePlayPause = () => {
        setPaused(!paused)
    }

    const toggleMute = () => {
        setMuted(!muted)
    }

    const handleDownload = async () => {
        if (!video_url) return null;
        Alert.alert('Download', 'Video download started!')

        await MediaSaveService.saveFromUrl(video_url, undefined, {
            caption,
            owner_username: owner.username,
            is_video: true,
            duration: video_duration || null,
            platform: null,
            thumbnailPath: thumbnail_src || null,
        })
    }

    const onProgress = (data: any) => {
        setCurrentTime(data.currentTime)
    }

    const onLoad = (data: any) => {
        setDuration(data.duration)
    }

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60)
        const secs = Math.floor(seconds % 60)
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`
    }

    //ask for permission of Extra space storage
    useEffect(() => {
        (async () => {
            await fileManager.requestStoragePermission()
        })()
    }, [])

    if (!video_url) {
        return (
            <View style={styles.errorContainer}>
                <Icon name="alert-circle-outline" size={50} color="#fff" />
                <Text style={styles.errorText}>Video not available</Text>
            </View>
        )
    }

    return (
        <View style={styles.container}>
            {/* Video Player */}
            <Pressable
                style={styles.videoContainer}
                onPress={togglePlayPause}
            >
                <Video
                    ref={videoRef}
                    source={{ uri: video_url }}
                    style={styles.video}
                    resizeMode="cover"
                    repeat={true}
                    paused={paused}
                    muted={muted}
                    onProgress={onProgress}
                    onLoad={onLoad}
                    playInBackground={false}
                    playWhenInactive={false}
                />

                {/* Play/Pause Icon in Center */}
                {paused && (
                    <View style={styles.playPauseOverlay}>
                        <Icon name="play" size={80} color="rgba(255,255,255,0.9)" />
                    </View>
                )}

                {/* Bottom Gradient with Owner Info */}
                <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.8)']}
                    style={styles.bottomGradient}
                >
                    {/* Owner Details */}
                    <View style={styles.ownerContainer}>
                        <View style={styles.avatarPlaceholder}>
                            <Text style={styles.avatarText}>
                                {owner.username.charAt(0).toUpperCase()}
                            </Text>
                        </View>
                        <View style={styles.ownerInfo}>
                            <Text style={styles.username}>@{owner.username}</Text>
                            <Text style={styles.fullName}>{owner.full_name}</Text>
                        </View>
                    </View>

                    {/* Caption */}
                    {caption && (
                        <View style={styles.captionContainer}>
                            <Text style={styles.caption} numberOfLines={2}>
                                {caption}
                            </Text>
                        </View>
                    )}

                    {/* Audio Indicator */}
                    {has_audio && (
                        <View style={styles.audioContainer}>
                            <Icon name="musical-notes" size={14} color="#fff" />
                            <Text style={styles.audioText}>Original audio</Text>
                        </View>
                    )}

                    {/* Progress Bar */}
                    <View style={styles.progressContainer}>
                        <View style={styles.progressBar}>
                            <View
                                style={[
                                    styles.progressFill,
                                    { width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }
                                ]}
                            />
                        </View>
                        <Text style={styles.timeText}>
                            {formatTime(currentTime)} / {formatTime(duration)}
                        </Text>
                    </View>
                </LinearGradient>

                {/* Right Side Actions */}
                <View style={styles.rightActions}>
                    {/* Mute/Unmute Button */}
                    <TouchableOpacity
                        onPress={toggleMute}
                        style={styles.actionButton}
                    >
                        <View style={styles.iconCircle}>
                            <Icon
                                name={muted ? 'volume-mute' : 'volume-high'}
                                size={24}
                                color="#fff"
                            />
                        </View>
                    </TouchableOpacity>

                    {/* Download Button */}
                    <TouchableOpacity
                        onPress={handleDownload}
                        style={styles.actionButton}
                    >
                        <View style={styles.iconCircle}>
                            <Icon name="download-outline" size={24} color="#fff" />
                        </View>
                        <Text style={styles.actionText}>Save</Text>
                    </TouchableOpacity>

                    {/* Share Button */}
                    <TouchableOpacity onPress={async () => await shareManager.shareInstagramContent(video_url, caption, true)} style={styles.actionButton}>
                        <View style={styles.iconCircle}>
                            <Icon name="paper-plane-outline" size={24} color="#fff" />
                        </View>
                        <Text style={styles.actionText}>Share</Text>
                    </TouchableOpacity>

                </View>
            </Pressable>
        </View>
    )
}

export default InstagramReelVideo

const styles = StyleSheet.create({
    container: {
        width: width,
        height: height,
        backgroundColor: '#000',
    },
    videoContainer: {
        flex: 1,
        position: 'relative',
    },
    video: {
        width: '100%',
        height: '100%',
    },
    playPauseOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.3)',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#000',
    },
    errorText: {
        color: '#fff',
        fontSize: 16,
        marginTop: 12,
    },
    bottomGradient: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 70,
        paddingBottom: 20,
        paddingHorizontal: 16,
        paddingTop: 40,
    },
    ownerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    avatarPlaceholder: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#f56040',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#fff',
    },
    avatarText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    ownerInfo: {
        marginLeft: 10,
        flex: 1,
    },
    username: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    fullName: {
        color: '#fff',
        fontSize: 12,
        opacity: 0.8,
        marginTop: 2,
    },
    captionContainer: {
        marginBottom: 10,
    },
    caption: {
        color: '#fff',
        fontSize: 14,
        lineHeight: 18,
    },
    audioContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    audioText: {
        color: '#fff',
        fontSize: 12,
        marginLeft: 6,
        opacity: 0.9,
    },
    progressContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    progressBar: {
        flex: 1,
        height: 3,
        backgroundColor: 'rgba(255,255,255,0.3)',
        borderRadius: 2,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#fff',
    },
    timeText: {
        color: '#fff',
        fontSize: 11,
        fontWeight: '500',
        minWidth: 70,
    },
    rightActions: {
        position: 'absolute',
        right: 12,
        bottom: 100,
        gap: 24,
    },
    actionButton: {
        alignItems: 'center',
        gap: 4,
    },
    iconCircle: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: 'rgba(255,255,255,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    actionText: {
        color: '#fff',
        fontSize: 11,
        fontWeight: '500',
    },
})