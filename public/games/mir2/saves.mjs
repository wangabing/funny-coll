export function openSaves() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('funny-coll-mir2', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('campaigns')
    request.onerror = () => reject(request.error)
    request.onblocked = () => reject(new Error('存档正在其他页面打开'))
    request.onsuccess = () => {
      const db = request.result
      db.onversionchange = () => db.close()
      resolve(db)
    }
  })
}

export function readCampaign(db, mode) {
  return new Promise((resolve, reject) => {
    const request = db.transaction('campaigns').objectStore('campaigns').get(mode)
    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result)
  })
}

export function writeCampaign(db, mode, previousRevision, data) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('campaigns', 'readwrite')
    const store = transaction.objectStore('campaigns')
    const revision = previousRevision + 1
    const request = store.get(mode)
    request.onsuccess = () => {
      if ((request.result?.revision ?? 0) !== previousRevision) {
        transaction.abort()
        return
      }
      store.put({ revision, data }, mode)
    }
    transaction.oncomplete = () => resolve(revision)
    transaction.onabort = () => reject(transaction.error ?? new Error('另一页面已更新该存档'))
  })
}
