class InstagramAuthManager {
    private baseUrl: string = "https://www.instagram.com";
    private apiUrl: string = "https://i.instagram.com/api/v1";
    private userAgent: string;
    private xIgAppId: string = "936619743392459";

    constructor(userAgent?: string) {
        this.userAgent = userAgent ||
            "Instagram 276.0.0.27.98 Android (33/13; 420dpi; 1080x2400; Samsung; SM-G991B; o1s; exynos2100; en_US; 458229237)";
    }

    // Extract CSRF token from HTML response
    private extractCsrfFromHtml(html: string): string | null {
        // Try multiple patterns to find CSRF token
        const patterns = [
            /"csrf_token":"([^"]+)"/,
            /csrftoken=([^;]+)/,
            /"token":"([^"]+)"/,
            /csrf_token"?\s*:\s*"([^"]+)"/
        ];

        for (const pattern of patterns) {
            const match = html.match(pattern);
            if (match && match[1]) {
                return match[1];
            }
        }
        return null;
    }

    // Extract cookies from response headers
    private extractCookies(headers: any): Map<string, string> {
        const cookies = new Map<string, string>();

        // Check different possible header formats
        const setCookieHeader = headers.get('set-cookie') ||
            headers.get('Set-Cookie') ||
            headers.map?.['set-cookie'] || '';

        if (typeof setCookieHeader === 'string') {
            const cookieArray = setCookieHeader.split(',');
            cookieArray.forEach(cookie => {
                const [nameValue] = cookie.split(';');
                const [name, value] = nameValue.trim().split('=');
                if (name && value) {
                    cookies.set(name.trim(), value.trim());
                }
            });
        }

        return cookies;
    }

    async getCsrfToken(): Promise<{ csrfToken: string; cookies: Map<string, string> }> {
        try {
            const response = await fetch(`${this.baseUrl}/accounts/login/`, {
                method: "GET",
                headers: {
                    "User-Agent": this.userAgent,
                    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
                    "Accept-Language": "en-US,en;q=0.5",
                    "Accept-Encoding": "gzip, deflate",
                },
            });

            // Get the HTML body to extract CSRF token
            const html = await response.text();
            const csrfToken = this.extractCsrfFromHtml(html);

            if (!csrfToken) {
                throw new Error("Failed to retrieve CSRF token from HTML");
            }

            // Try to extract cookies (they might not be accessible in RN)
            const cookies = this.extractCookies(response.headers);

            // Add CSRF token to cookies manually
            cookies.set('csrftoken', csrfToken);

            console.log('CSRF Token:', csrfToken);
            console.log('Cookies:', Array.from(cookies.entries()));

            return { csrfToken, cookies };
        } catch (error) {
            throw new Error("Error getting CSRF token: " + error);
        }
    }

    // Format cookies for request
    private formatCookiesFromMap(cookies: Map<string, string>): string {
        return Array.from(cookies.entries())
            .map(([key, value]) => `${key}=${value}`)
            .join('; ');
    }

    async login(username: string, password: string): Promise<{
        success: boolean;
        cookies?: Map<string, string>;
        userId?: string;
        message?: string;
    }> {
        try {
            // Get CSRF token first
            const { csrfToken, cookies: initialCookies } = await this.getCsrfToken();

            // Generate timestamp
            const timestamp = Math.floor(Date.now() / 1000);

            // Prepare login data (Instagram mobile API format)
            const loginData = new URLSearchParams({
                username: username,
                password: password,
                guid: this.generateUUID(),
                phone_id: this.generateUUID(),
                _csrftoken: csrfToken,
                device_id: this.generateDeviceId(),
                login_attempt_count: '0',
            });

            console.log('Login attempt with username:', username);

            // Perform login using mobile API endpoint
            const response = await fetch(`${this.apiUrl}/accounts/login/`, {
                method: "POST",
                headers: {
                    "User-Agent": this.userAgent,
                    "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
                    "X-IG-App-ID": this.xIgAppId,
                    "X-CSRFToken": csrfToken,
                    "Accept": "*/*",
                    "Accept-Language": "en-US",
                    "Cookie": this.formatCookiesFromMap(initialCookies),
                },
                body: loginData.toString(),
            });

            console.log('Response status:', response.status);
            console.log('Response headers:', response.headers);

            // Check if response is JSON or HTML
            const contentType = response.headers.get('content-type') || '';
            const responseText = await response.text();

            console.log('Response content type:', contentType);
            console.log('Response preview:', responseText.substring(0, 200));

            let result;
            if (contentType.includes('application/json')) {
                result = JSON.parse(responseText);
            } else {
                // If HTML response, Instagram blocked the request
                console.error('Received HTML instead of JSON - request blocked');
                return {
                    success: false,
                    message: "Login blocked by Instagram. Try using official Instagram app or wait before retrying."
                };
            }

            console.log('Login response:', result);

            if (result.logged_in_user || result.status === 'ok') {
                const newCookies = this.extractCookies(response.headers);

                // Merge cookies
                initialCookies.forEach((value, key) => {
                    if (!newCookies.has(key)) {
                        newCookies.set(key, value);
                    }
                });

                return {
                    success: true,
                    cookies: newCookies,
                    userId: result.logged_in_user?.pk || result.user_id,
                    message: "Login successful",
                };
            } else {
                return {
                    success: false,
                    message: result.message || result.error_type || "Login failed",
                };
            }
        } catch (error) {
            console.error('Login error details:', error);
            throw new Error("Login error: " + error);
        }
    }

    // Helper functions to generate required IDs
    private generateUUID(): string {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
            const r = Math.random() * 16 | 0;
            const v = c === 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    }

    private generateDeviceId(): string {
        return 'android-' + this.generateRandomString(16);
    }

    private generateRandomString(length: number): string {
        const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
        let result = '';
        for (let i = 0; i < length; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    }

    async verifySession(cookies: Map<string, string>): Promise<boolean> {
        try {
            const response = await fetch(`${this.baseUrl}/`, {
                method: "GET",
                headers: {
                    "User-Agent": this.userAgent,
                    "Cookie": this.formatCookiesFromMap(cookies),
                },
            });

            const text = await response.text();
            return text.includes('"is_logged_in":true');
        } catch (error) {
            console.error("Session verification error:", error);
            return false;
        }
    }
}

export default InstagramAuthManager;