import { openDB } from 'idb'
import { DEFAULT_INGREDIENTS, DEFAULT_SETTINGS } from '../utils/constants'

const DB_NAME = 'recipe-app'
const DB_VERSION = 1

export async function initDB() {
  const db = await openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('recipes')) {
        db.createObjectStore('recipes', { keyPath: 'date' })
      }
      if (!db.objectStoreNames.contains('ingredients')) {
        db.createObjectStore('ingredients', { keyPath: 'id' })
      }
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'id' })
      }
    },
  })

  const ingredientStore = await db.get('ingredients', 'main')
  if (!ingredientStore) {
    await db.put('ingredients', { id: 'main', ...DEFAULT_INGREDIENTS })
  }

  const settingsStore = await db.get('settings', 'main')
  if (!settingsStore) {
    await db.put('settings', { id: 'main', ...DEFAULT_SETTINGS })
  }

  return db
}

export async function getTodayRecipe() {
  const db = await openDB(DB_NAME, DB_VERSION)
  const today = new Date().toISOString().split('T')[0]
  return db.get('recipes', today)
}

export async function saveRecipe(date, recipe) {
  const db = await openDB(DB_NAME, DB_VERSION)
  return db.put('recipes', { date, ...recipe })
}

export async function getRecentRecipes(days = 5) {
  const db = await openDB(DB_NAME, DB_VERSION)
  const all = await db.getAll('recipes')
  const sorted = all.sort((a, b) => b.date.localeCompare(a.date))
  return sorted.slice(0, days)
}

export async function getYesterdayRecipe() {
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
  const db = await openDB(DB_NAME, DB_VERSION)
  return db.get('recipes', yesterday)
}

export async function getIngredients() {
  const db = await openDB(DB_NAME, DB_VERSION)
  return db.get('ingredients', 'main')
}

export async function saveIngredients(data) {
  const db = await openDB(DB_NAME, DB_VERSION)
  return db.put('ingredients', { id: 'main', ...data })
}

export async function getSettings() {
  const db = await openDB(DB_NAME, DB_VERSION)
  const data = await db.get('settings', 'main')
  return data || { id: 'main', ...DEFAULT_SETTINGS }
}

export async function saveSettings(settings) {
  const db = await openDB(DB_NAME, DB_VERSION)
  return db.put('settings', { id: 'main', ...settings })
}

export async function getRecipe(date) {
  const db = await openDB(DB_NAME, DB_VERSION)
  return db.get('recipes', date)
}
