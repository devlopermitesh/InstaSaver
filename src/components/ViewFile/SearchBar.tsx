import React from 'react';
import { View, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { COLORS, SIZES } from '../../utils/theme';

type Props = {
    value?: string;
    onChangeText?: (text: string) => void;
    placeholder?: string;
    onFocus?: () => void;
    onBlur?: () => void;
};

const SearchBar = ({
    value,
    onChangeText,
    placeholder = 'Search media...',
    onFocus,
    onBlur,
}: Props) => {
    return (
        <View style={styles.container}>
            <TouchableOpacity style={styles.iconContainer} activeOpacity={1}>
                <Ionicons
                    name="search-outline"          // clean magnifying glass (outline looks modern)
                    size={22}
                    color={COLORS.textSecondary}   // grayish for inactive
                />
            </TouchableOpacity>

            <TextInput
                style={styles.input}
                placeholder={placeholder}
                placeholderTextColor={COLORS.textSecondary}
                value={value}
                onChangeText={onChangeText}
                onFocus={onFocus}
                onBlur={onBlur}
                autoCapitalize="none"
                returnKeyType="search"
                selectionColor={COLORS.accent}   // cursor color matches accent (pink/red)
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.surface,     // slightly lighter dark than main bg
        borderRadius: 12,                    // same as your card radius
        borderWidth: 1,
        borderColor: COLORS.border,          // subtle #222
        marginHorizontal: SIZES.padding,
        marginVertical: 8,
        paddingHorizontal: 12,
        height: 48,                          // standard mobile search height
    },
    iconContainer: {
        paddingRight: 8,
    },
    input: {
        flex: 1,
        color: COLORS.text,
        fontSize: 16,
        paddingVertical: 0,                  // no extra padding issues
    },
});

export default SearchBar;