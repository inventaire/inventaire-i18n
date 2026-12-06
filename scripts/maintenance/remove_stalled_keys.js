import serverEnStrings from '../../src/server/en.json' with { type: 'json' }
import clientEnStrings from '../../src/client/en.json' with { type: 'json' }

const activeServerKeys = new Set(Object.keys(serverEnStrings))
const activeClientKeys = new Set(Object.keys(clientEnStrings))

export function removeServerStaledKeys (resource) {
  const entries = Object.entries(resource).filter(isActiveServerKey)
  return Object.fromEntries(entries)
}

export function removeClientStaledKeys (resource) {
  const entries = Object.entries(resource).filter(isActiveClientKey)
  return Object.fromEntries(entries)
}


function isActiveServerKey ([ key, value ]) {
  return activeServerKeys.has(key) && value != null
}

function isActiveClientKey ([ key, value ]) {
  return activeClientKeys.has(key) && value != null
}
