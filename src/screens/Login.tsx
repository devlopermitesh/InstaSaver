import { Image, StyleSheet, Text, TextInput, View, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native'
import React, { useState } from 'react'
import { screenHeight, screenWidth } from '../utils/Scale'
import { authManager } from '../lib'


const Login = () => {
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')


    const handleLogin = async () => {
        if (!username || !password) {
            setError('Please enter username and password')
            return
        }

        setLoading(true)
        setError('')

        try {
            const result = await authManager.login(username, password)

            if (result.success) {
                // Store cookies and navigate to home
                console.log('Login successful!', result.cookies)
                // Navigate to home screen or store session
            } else {
                setError(result.message || 'Login failed')
                console.log("result", result)
            }
        } catch (err) {
            setError('An error occurred. Please try again.')
            console.error('Login error:', err)
        } finally {
            setLoading(false)
        }
    }

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.imgContainer}>
                    <Image
                        source={require("../assets/Images/instalogo.png")}
                        style={styles.image}
                    />
                </View>

                <View style={styles.formWrap}>
                    <TextInput
                        placeholder="Username, email or phone"
                        editable
                        maxLength={60}
                        onChangeText={text => setUsername(text)}
                        value={username}
                        style={styles.textInput}
                        autoCapitalize="none"
                        autoCorrect={false}
                    />

                    <TextInput
                        placeholder="Password"
                        editable
                        maxLength={60}
                        onChangeText={text => setPassword(text)}
                        value={password}
                        style={styles.textInput}
                        secureTextEntry
                        autoCapitalize="none"
                        autoCorrect={false}
                    />

                    {error ? (
                        <Text style={styles.errorText}>{error}</Text>
                    ) : null}

                    <TouchableOpacity
                        style={[
                            styles.loginButton,
                            (!username || !password || loading) && styles.loginButtonDisabled
                        ]}
                        onPress={handleLogin}
                        disabled={!username || !password || loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.loginButtonText}>Log In</Text>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.forgotPassword}>
                        <Text style={styles.forgotPasswordText}>
                            Forgot password?
                        </Text>
                    </TouchableOpacity>
                </View>

            </ScrollView>

            <View style={styles.footer}>
                <Text style={styles.footerText}>
                    Don't have an account?
                </Text>
                <TouchableOpacity>
                    <Text style={styles.signUpText}> Sign up</Text>
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    )
}

export default Login

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#fff"
    },
    scrollContent: {
        flexGrow: 1,
        paddingBottom: 80
    },
    imgContainer: {
        height: screenHeight * 0.35,
        width: screenWidth,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
    },
    image: {
        height: screenWidth * 0.22,
        width: screenWidth * 0.22,
        resizeMode: "contain"
    },
    formWrap: {
        width: screenWidth,
        paddingHorizontal: 20,
        gap: 12
    },
    textInput: {
        width: '100%',
        height: 50,
        backgroundColor: '#fafafa',
        borderWidth: 1,
        borderColor: '#dbdbdb',
        borderRadius: 5,
        paddingHorizontal: 15,
        fontSize: 14,
        color: '#262626'
    },
    errorText: {
        color: '#ed4956',
        fontSize: 13,
        textAlign: 'center',
        marginTop: 5
    },
    loginButton: {
        width: '100%',
        height: 50,
        backgroundColor: '#0095f6',
        borderRadius: 5,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 10
    },
    loginButtonDisabled: {
        backgroundColor: '#b2dffc',
        opacity: 0.6
    },
    loginButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600'
    },
    forgotPassword: {
        alignItems: 'center',
        marginTop: 15
    },
    forgotPasswordText: {
        color: '#00376b',
        fontSize: 13,
        fontWeight: '600'
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 60,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#dbdbdb',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20
    },
    footerText: {
        color: '#737373',
        fontSize: 13
    },
    signUpText: {
        color: '#0095f6',
        fontSize: 13,
        fontWeight: '600'
    }
})