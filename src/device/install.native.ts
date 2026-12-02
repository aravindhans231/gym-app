// Phone app build: it's already installed, so no install prompt. Backups are
// sent with the share sheet (to Drive, email, WhatsApp...).
import { Share } from 'react-native';

export const IS_WEB = false;
export const isInstalled = () => true;
export const canPromptInstall = () => false;
export const promptInstall = async () => false;
export const onInstallChange = (_cb: () => void) => () => {};

export async function saveTextFile(name: string, text: string): Promise<void> {
  await Share.share({ title: name, message: text });
}

/** Not available in the phone build; the More screen offers paste instead. */
export async function pickTextFile(): Promise<string | null> {
  return null;
}
