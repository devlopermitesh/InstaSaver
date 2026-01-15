import InstagramAuthManager from "./Auth";
import CollectionManager from "./db/localSQl";
import DownloadManager from "./downloadfile";
import FileManager from "./FileManager";
import ShareManager from "./ShareManager";
import useAccount from "./userstate";

const USER_AGENT = "Mozilla/5.0 (Linux; Android 13; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36"
const X_IG_APP_ID = "936619743392459"
const cookies = useAccount.getState().user?.cookies.join("; ")
export const downloader = new DownloadManager(USER_AGENT, X_IG_APP_ID, cookies)
export const authManager = new InstagramAuthManager()
export const fileManager = new FileManager()
export const collectionManager = new CollectionManager()
export const shareManager = new ShareManager()
export async function initCollectionDB() {
    await collectionManager.initialize();
}

