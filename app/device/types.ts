import type { Reminder } from '../core/reminders'
import type { Voice } from '../core/voice'

export type Buzz = 'tap' | 'right' | 'wrong' | 'win'
/** Everything that works differently in a browser and in the Android app. The rest of the code never asks which it is on. */
export interface Device {
  /** Where progress lives, in words for the settings page. */
  home: 'browser' | 'phone'
  /** A second saved copy, where the platform offers a safer place. */
  keep(key: string, text: string): void
  kept(key: string): Promise<string | null>
  /** Report the voices now and whenever they change. */
  voices(tell: (list: Voice[]) => void): void
  /** Settles when the voice has finished, or was stopped. */
  speak(text: string, voice: Voice, rate: number, pitch?: number): Promise<void>
  hush(): void
  /** Open the system page for adding a voice, if there is one. */
  addVoice?(): void
  canBuzz: boolean
  buzz(kind: Buzz): void
  /** Hand a file to the person: a download, or the Android share sheet. */
  giveFile(name: string, text: string): Promise<void>
  /** The hardware back button. */
  onBack(run: () => void): void
  leave(): void
  /** Called when the app goes out of sight. */
  onHide(run: () => void): void
  /** Colour of the clock and battery icons on top of the page. */
  barText(color: 'light' | 'dark'): void
  reminders?: { allow(): Promise<boolean>; plan(list: Reminder[]): Promise<void> }
}
