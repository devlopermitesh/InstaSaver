import SQLite, { SQLError, SQLTransaction, WebsqlDatabase } from 'react-native-sqlite-2';
import RNFS from 'react-native-fs';
/**
 * Media item interface
 */
interface MediaItem {
    id?: number;
    type: 'image' | 'video';
    filePath: string;
    thumbnailPath?: string;
    caption?: string;
    sourceUrl?: string;
    username?: string;
    platform?: 'instagram' | 'tiktok' | 'youtube';
    duration?: number; // for videos
    fileSize?: number;
    createdAt: number;
    isFavorite?: boolean;
}

/**
 * Professional Collection Manager using SQLite (react-native-sqlite-2)
 * Fast, scalable, and supports rich metadata
 */
class CollectionManager {
    private db: WebsqlDatabase | null = null;
    private readonly DB_NAME = 'instasave.db';
    private readonly TABLE_NAME = 'media_items';
    database_version = '1.0';
    database_displayname = 'InstasaveDb';
    database_size = 200000;

    /**
     * Initialize database and create tables
     */
    async initialize(): Promise<void> {
        return new Promise((resolve, reject) => {
            try {
                this.db = SQLite.openDatabase(
                    this.DB_NAME,
                    this.database_version,
                    this.database_displayname,
                    this.database_size,

                );

                // Create table if not exists
                this.db.transaction((tx: SQLTransaction) => {
                    tx.executeSql(
                        `CREATE TABLE IF NOT EXISTS ${this.TABLE_NAME} (
                            id INTEGER PRIMARY KEY AUTOINCREMENT,
                            type TEXT NOT NULL,
                            filePath TEXT NOT NULL UNIQUE,
                            thumbnailPath TEXT,
                            caption TEXT,
                            sourceUrl TEXT,
                            username TEXT,
                            platform TEXT,
                            duration INTEGER,
                            fileSize INTEGER,
                            createdAt INTEGER NOT NULL,
                            isFavorite INTEGER DEFAULT 0
                        )`,
                        [],
                        () => {
                            console.log('Table created successfully');
                        },
                        (_, error: SQLError) => {
                            console.error('Create table error:', error);
                            return false;
                        }
                    );

                    // Create indexes for faster queries
                    tx.executeSql(
                        `CREATE INDEX IF NOT EXISTS idx_createdAt 
                        ON ${this.TABLE_NAME}(createdAt DESC)`,
                        [],
                        () => console.log('Index idx_createdAt created'),
                        (_, error: SQLError) => {
                            console.error('Create index error:', error);
                            return false;
                        }
                    );

                    tx.executeSql(
                        `CREATE INDEX IF NOT EXISTS idx_type 
                        ON ${this.TABLE_NAME}(type)`,
                        [],
                        () => console.log('Index idx_type created'),
                        (_, error: SQLError) => {
                            console.error('Create index error:', error);
                            return false;
                        }
                    );
                },
                    (error: SQLError) => {
                        console.error('Transaction error:', error);
                        reject(error);
                    },
                    () => {
                        console.log('Database initialized successfully');
                        resolve();
                    });
            } catch (error) {
                console.error('Database initialization error:', error);
                reject(error);
            }
        });
    }


    /**
     * Add media record to database
     */
    async addMediaToDatabase(item: MediaItem): Promise<void> {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            this.db.transaction((tx: SQLTransaction) => {
                tx.executeSql(
                    `INSERT OR REPLACE INTO ${this.TABLE_NAME} 
                    (type, filePath, caption, sourceUrl, username, platform, fileSize, createdAt)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                    [
                        item.type,
                        item.filePath,
                        item.caption || null,
                        item.sourceUrl || null,
                        item.username || null,
                        item.platform || null,
                        item.fileSize || null,
                        item.createdAt,
                    ],
                    () => {
                        console.log('Media added to database');
                        resolve();
                    },
                    (_, error: SQLError) => {
                        console.error('Insert error:', error);
                        reject(error);
                        return false;
                    }
                );
            });
        });
    }

    /**
     * Get all media items (with pagination)
     * FAST: Uses indexed SQL query instead of file scanning
     */
    async getAllMedia(
        limit: number = 20,
        offset: number = 0
    ): Promise<MediaItem[]> {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            this.db.transaction((tx: SQLTransaction) => {
                tx.executeSql(
                    `SELECT * FROM ${this.TABLE_NAME} 
                    ORDER BY createdAt DESC 
                    LIMIT ? OFFSET ?`,
                    [limit, offset],
                    async (_, results) => {
                        const items: MediaItem[] = [];
                        for (let i = 0; i < results.rows.length; i++) {
                            const row = results.rows.item(i);
                            console.log("rowfilpath", row.filePath)
                            // Verify file still exists its not work as expected reason some time os content or file 
                            const filePath = row.filePath.replace('file://', '');
                            try {
                                const exists = await RNFS.exists(filePath);
                                console.log(`Checking file existence for ${filePath}: ${exists}`)
                                if (true) {
                                    items.push({
                                        id: row.id,
                                        type: row.type,
                                        filePath: row.filePath,
                                        thumbnailPath: row.thumbnailPath,
                                        caption: row.caption,
                                        sourceUrl: row.sourceUrl,
                                        username: row.username,
                                        platform: row.platform,
                                        duration: row.duration,
                                        fileSize: row.fileSize,
                                        createdAt: row.createdAt,
                                        isFavorite: row.isFavorite === 1,
                                    });
                                } else {
                                    // File deleted, remove from database
                                    this.deleteMedia(row.id);
                                }
                            } catch (err) {
                                console.error('File check error:', err);
                            }
                        }

                        resolve(items);
                    },
                    (_, error: SQLError) => {
                        console.error('Query error:', error);
                        reject(error);
                        return false;
                    }
                );
            });
        });
    }

    /**
     * Get media by type (images only or videos only)
     * FAST: Uses indexed query
     */
    async getMediaByType(
        type: 'image' | 'video',
        limit: number = 20,
        offset: number = 0
    ): Promise<MediaItem[]> {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            this.db.transaction((tx: SQLTransaction) => {
                tx.executeSql(
                    `SELECT * FROM ${this.TABLE_NAME} 
                    WHERE type = ? 
                    ORDER BY createdAt DESC 
                    LIMIT ? OFFSET ?`,
                    [type, limit, offset],
                    async (_, results) => {
                        const items = await this.processResults(results);
                        resolve(items);
                    },
                    (_, error: SQLError) => {
                        console.error('Query error:', error);
                        reject(error);
                        return false;
                    }
                );
            });
        });
    }

    /**
     * Search media by caption or username
     * FAST: SQL LIKE query
     */
    async searchMedia(
        query: string,
        limit: number = 20
    ): Promise<MediaItem[]> {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            this.db.transaction((tx: SQLTransaction) => {
                tx.executeSql(
                    `SELECT * FROM ${this.TABLE_NAME} 
                    WHERE caption LIKE ? OR username LIKE ?
                    ORDER BY createdAt DESC 
                    LIMIT ?`,
                    [`%${query}%`, `%${query}%`, limit],
                    async (_, results) => {
                        const items = await this.processResults(results);
                        resolve(items);
                    },
                    (_, error: SQLError) => {
                        console.error('Search error:', error);
                        reject(error);
                        return false;
                    }
                );
            });
        });
    }

    /**
     * Get total count
     */
    async getTotalCount(): Promise<number> {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            this.db.transaction((tx: SQLTransaction) => {
                tx.executeSql(
                    `SELECT COUNT(*) as count FROM ${this.TABLE_NAME}`,
                    [],
                    (_, results) => {
                        const count = results.rows.item(0).count;
                        resolve(count);
                    },
                    (_, error: SQLError) => {
                        console.error('Count error:', error);
                        reject(error);
                        return false;
                    }
                );
            });
        });
    }

    /**
     * Delete media item
     */
    async deleteMedia(id: number): Promise<boolean> {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            // First get the file path
            this.db.transaction((tx: SQLTransaction) => {
                tx.executeSql(
                    `SELECT filePath FROM ${this.TABLE_NAME} WHERE id = ?`,
                    [id],
                    async (_, results) => {
                        if (results.rows.length > 0) {
                            const filePath = results.rows.item(0).filePath.replace('file://', '');

                            // Delete file if exists
                            try {
                                const exists = await RNFS.exists(filePath);
                                if (exists) {
                                    await RNFS.unlink(filePath);
                                }
                            } catch (err) {
                                console.error('File delete error:', err);
                            }
                        }

                        // Delete from database
                        tx.executeSql(
                            `DELETE FROM ${this.TABLE_NAME} WHERE id = ?`,
                            [id],
                            () => {
                                console.log('Media deleted');
                                resolve(true);
                            },
                            (_, error: SQLError) => {
                                console.error('Delete error:', error);
                                reject(error);
                                return false;
                            }
                        );
                    },
                    (_, error: SQLError) => {
                        console.error('Query error:', error);
                        reject(error);
                        return false;
                    }
                );
            });
        });
    }

    /**
     * Update media caption
     */
    async updateCaption(id: number, caption: string): Promise<boolean> {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            this.db.transaction((tx: SQLTransaction) => {
                tx.executeSql(
                    `UPDATE ${this.TABLE_NAME} SET caption = ? WHERE id = ?`,
                    [caption, id],
                    () => {
                        console.log('Caption updated');
                        resolve(true);
                    },
                    (_, error: SQLError) => {
                        console.error('Update error:', error);
                        reject(error);
                        return false;
                    }
                );
            });
        });
    }

    /**
     * Toggle favorite
     */
    async toggleFavorite(id: number): Promise<boolean> {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            this.db.transaction((tx: SQLTransaction) => {
                tx.executeSql(
                    `UPDATE ${this.TABLE_NAME} 
                    SET isFavorite = CASE WHEN isFavorite = 1 THEN 0 ELSE 1 END 
                    WHERE id = ?`,
                    [id],
                    () => {
                        console.log('Favorite toggled');
                        resolve(true);
                    },
                    (_, error: SQLError) => {
                        console.error('Toggle favorite error:', error);
                        reject(error);
                        return false;
                    }
                );
            });
        });
    }

    /**
     * Get favorites only
     */
    async getFavorites(limit: number = 20, offset: number = 0): Promise<MediaItem[]> {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            this.db.transaction((tx: SQLTransaction) => {
                tx.executeSql(
                    `SELECT * FROM ${this.TABLE_NAME} 
                    WHERE isFavorite = 1 
                    ORDER BY createdAt DESC 
                    LIMIT ? OFFSET ?`,
                    [limit, offset],
                    async (_, results) => {
                        const items = await this.processResults(results);
                        resolve(items);
                    },
                    (_, error: SQLError) => {
                        console.error('Query error:', error);
                        reject(error);
                        return false;
                    }
                );
            });
        });
    }

    /**
     * Get statistics
     */
    async getStats(): Promise<{
        totalCount: number;
        imageCount: number;
        videoCount: number;
        favoriteCount: number;
    }> {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            const stats = {
                totalCount: 0,
                imageCount: 0,
                videoCount: 0,
                favoriteCount: 0,
            };

            this.db.transaction((tx: SQLTransaction) => {
                // Total count
                tx.executeSql(
                    `SELECT COUNT(*) as count FROM ${this.TABLE_NAME}`,
                    [],
                    (_, results) => {
                        stats.totalCount = results.rows.item(0).count;
                    }
                );

                // Image count
                tx.executeSql(
                    `SELECT COUNT(*) as count FROM ${this.TABLE_NAME} WHERE type = 'image'`,
                    [],
                    (_, results) => {
                        stats.imageCount = results.rows.item(0).count;
                    }
                );

                // Video count
                tx.executeSql(
                    `SELECT COUNT(*) as count FROM ${this.TABLE_NAME} WHERE type = 'video'`,
                    [],
                    (_, results) => {
                        stats.videoCount = results.rows.item(0).count;
                    }
                );

                // Favorite count
                tx.executeSql(
                    `SELECT COUNT(*) as count FROM ${this.TABLE_NAME} WHERE isFavorite = 1`,
                    [],
                    (_, results) => {
                        stats.favoriteCount = results.rows.item(0).count;
                    }
                );
            },
                (error: SQLError) => {
                    console.error('Stats error:', error);
                    reject(error);
                },
                () => {
                    resolve(stats);
                });
        });
    }

    /**
     * Helper: Process SQL results
     */
    private async processResults(results: any): Promise<MediaItem[]> {
        const items: MediaItem[] = [];

        for (let i = 0; i < results.rows.length; i++) {
            const row = results.rows.item(i);
            items.push({
                id: row.id,
                type: row.type,
                filePath: row.filePath,
                thumbnailPath: row.thumbnailPath,
                caption: row.caption,
                sourceUrl: row.sourceUrl,
                username: row.username,
                platform: row.platform,
                duration: row.duration,
                fileSize: row.fileSize,
                createdAt: row.createdAt,
                isFavorite: row.isFavorite === 1,
            });
        }

        return items;
    }


}

export default CollectionManager;