import type { KeyObject } from 'node:crypto'
export function newPair(): { privateKey: KeyObject; publicKey: KeyObject }
export function makeKey(privateKey: KeyObject, note: { id: string; name: string; until?: string }): string
export function lastDay(days: number, from?: Date): string
