class DownloadManager {
    _userAgent: string;
    _xIgAppId: string;
    _cookies: string | undefined;
    doc_id: string = "10015901848480474";
    lsd: string = "AVqbxe3J_YA";

    constructor(userAgent: string, xIgAppId: string, cookies?: string) {
        this._userAgent = userAgent;
        this._xIgAppId = xIgAppId;
        this._cookies = cookies;

        if (!this._userAgent || !this._xIgAppId) {
            throw new Error("Required headers not found in ENV");
        }
    }

    getId(url: string): string | null {
        const regex = /instagram.com\/(?:[A-Za-z0-9_.]+\/)?(p|reels|reel|stories)\/([A-Za-z0-9-_]+)/;
        const match = url.match(regex);
        return match && match[2] ? match[2] : null;
    }
    // Helper function to build query string manually (React Native compatible)
    private buildQueryString(params: Record<string, string>): string {
        return Object.entries(params)
            .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
            .join('&');
    }

    async fetchData(url: string, isPrivate: boolean = false) {
        try {
            if (isPrivate) {
                return await this.getInstagramGraphqlDataPrivate(url);
            }
            return await this.getInstagramGraphqlDataPublic(url);
        } catch (error) {
            throw new Error("Error fetching data: " + error);
        }
    }

    async getInstagramGraphqlDataPrivate(url: string) {
        try {
            const igId = this.getId(url);
            if (!igId) throw new Error("Invalid URL");
            if (!this._cookies) throw new Error("unable to Find the Video please login first")

            // Build query string manually instead of using URLSearchParams
            const variables = JSON.stringify({ shortcode: igId });
            const queryString = this.buildQueryString({
                variables: variables,
                doc_id: this.doc_id,
                lsd: this.lsd
            });

            const graphqlUrl = `https://www.instagram.com/api/graphql?${queryString}`;

            const response = await fetch(graphqlUrl, {
                method: "POST",
                headers: {
                    "User-Agent": this._userAgent,
                    "Content-Type": "application/x-www-form-urlencoded",
                    "X-IG-App-ID": this._xIgAppId,
                    "X-FB-LSD": this.lsd,
                    "X-ASBD-ID": "129477",
                    "Sec-Fetch-Site": "same-origin",
                    "Cookie": this._cookies,
                },
            });



            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const json = await response.json();
            const items = json?.data?.xdt_shortcode_media;

            return this.formatMediaData(items);
        } catch (error) {
            throw new Error("Error fetching private data: " + error);
        }
    }

    async getInstagramGraphqlDataPublic(url: string) {
        try {
            const igId = this.getId(url);
            if (!igId) throw new Error("Invalid URL");

            // Build query string manually instead of using URLSearchParams
            const variables = JSON.stringify({ shortcode: igId });
            const queryString = this.buildQueryString({
                variables: variables,
                doc_id: this.doc_id,
                lsd: this.lsd
            });

            const graphqlUrl = `https://www.instagram.com/api/graphql?${queryString}`;
            const response = await fetch(graphqlUrl, {
                method: "POST",
                headers: {
                    "User-Agent": this._userAgent,
                    "Content-Type": "application/x-www-form-urlencoded",
                    "X-IG-App-ID": this._xIgAppId,
                    "X-FB-LSD": this.lsd,
                    "X-ASBD-ID": "129477",
                    "Sec-Fetch-Site": "same-origin",
                },
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const json = await response.json();
            const items = json?.data?.xdt_shortcode_media;

            return this.formatMediaData(items);
        } catch (error) {
            throw new Error("Error fetching public data: " + error);
        }
    }

    private formatMediaData(items: any) {
        if (!items) return null;

        return {
            __typename: items?.__typename,
            shortcode: items?.shortcode,
            display_url: items?.display_url,
            display_resources: items?.display_resources,
            has_audio: items?.has_audio,
            video_url: items?.video_url,
            video_view_count: items?.video_view_count,
            video_play_count: items?.video_play_count,
            is_video: items?.is_video,
            caption: items?.edge_media_to_caption?.edges[0]?.node?.text,
            is_paid_partnership: items?.is_paid_partnership,
            location: items?.location,
            owner: items?.owner,
            product_type: items?.product_type,
            video_duration: items?.video_duration,
            thumbnail_src: items?.thumbnail_src,
            clips_music_attribution_info: items?.clips_music_attribution_info,
            sidecar: items?.edge_sidecar_to_children?.edges,
        };
    }
}

export default DownloadManager;