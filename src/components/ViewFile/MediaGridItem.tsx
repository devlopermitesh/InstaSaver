import React from 'react';
import { View, Image, TouchableOpacity, StyleSheet } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';   // ← Correct import for CLI
import { COLORS, SIZES } from '../../utils/theme';

type MediaItem = {
    id: string;
    type: 'image' | 'video';
    uri: string;
    favorited?: boolean;
};

type Props = {
    item: MediaItem;
    onPress?: () => void;
};

const MediaGridItem = ({ item, onPress }: Props) => {
    return (
        <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.85}>
            <Image source={{ uri: item.uri }} style={styles.image} resizeMode="cover" />

            {/* Favorite heart – filled version */}
            {item.favorited && (
                <Ionicons
                    name="heart"
                    size={SIZES.iconSize}
                    color={COLORS.accent}
                    style={styles.favoriteIcon}
                />
            )}

            {/* Video play overlay */}
            {item.type === 'video' && (
                <View style={styles.playOverlay}>
                    <Ionicons
                        name="play-circle"
                        size={50}
                        color="#FFFFFF"
                    />
                </View>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        margin: SIZES.margin,
        borderRadius: SIZES.borderRadius,
        overflow: 'hidden',
        backgroundColor: COLORS.surface,
        aspectRatio: 1, // square items
    },
    image: {
        ...StyleSheet.absoluteFillObject,
    },
    favoriteIcon: {
        position: 'absolute',
        top: 8,
        right: 8,
        zIndex: 10,
    },
    playOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: COLORS.overlay,
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default MediaGridItem;