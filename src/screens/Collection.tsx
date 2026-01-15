import React, { useEffect, useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    View,
    FlatList,
    TouchableOpacity,
    TextInput,
} from 'react-native';
import MediaGridItem from '../components/ViewFile/MediaGridItem';
import { COLORS, SIZES } from '../utils/theme';
import SearchBar from '../components/ViewFile/SearchBar';
import { collectionManager } from '../lib';



const Collection = () => {
    const [text, settext] = useState('');
    const [mediaData, setMediaData] = useState<Array<{ id: string; type: 'image' | 'video'; uri: string; favorited?: boolean }>>([]);
    const renderItem = ({ item }: { item: typeof mediaData[0] }) => (
        <MediaGridItem item={item} onPress={() => console.log('Open', item.id)} />
    );
    useEffect(() => {
        let mounted = true;

        const loadMedia = async () => {
            try {
                const items = await collectionManager.getAllMedia(20, 0);

                if (!mounted) return;

                setMediaData(
                    items.map(i => ({
                        id: String(i.id),              // never empty
                        type: i.type,
                        uri: i.filePath,
                        favorited: Boolean(i.isFavorite),
                    }))

                );
                console.log("Loaded media items:", items)
            } catch (e) {
                console.error('Failed to load media:', e);
            }
        };

        loadMedia();


        return () => {
            mounted = false;
        };
    }, [text]);

    return (
        <View style={styles.container}>
            {/* Header / Search */}
            <View style={styles.header}>
                <Text style={styles.title}>Collection</Text>
            </View>
            {/* Search Bar - placed right below header */}
            <SearchBar
                // value={searchQuery}          // add state if you want real search
                onChangeText={settext}
                placeholder="Search media..."
            />
            {/* Tabs */}
            <View style={styles.tabs}>
                {['All', 'Images', 'Videos', 'Favorites'].map((tab) => (
                    <TouchableOpacity key={tab} style={styles.tabItem}>
                        <Text
                            style={[
                                styles.tabText,
                                tab === 'All' && styles.tabTextActive, // make "All" active by default
                            ]}
                        >
                            {tab}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Grid */}
            <FlatList
                data={mediaData}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                numColumns={2}
                contentContainerStyle={styles.grid}
                showsVerticalScrollIndicator={false}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: SIZES.padding,
        paddingTop: 50, // safe area
        paddingBottom: 10,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    tabs: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    tabItem: {
        paddingVertical: 8,
        paddingHorizontal: 16,
    },
    tabText: {
        color: COLORS.textSecondary,
        fontSize: 16,
        fontWeight: '600',
    },
    tabTextActive: {
        color: COLORS.text,
        borderBottomWidth: 2,
        borderBottomColor: COLORS.accent,
    },
    grid: {
        paddingHorizontal: SIZES.margin,
    },
});

export default Collection;