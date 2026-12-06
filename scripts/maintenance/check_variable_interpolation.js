#!/usr/bin/env node

import serverEnStrings from '../../src/server/en.json' with { type: 'json' }
import clientEnStrings from '../../src/client/en.json' with { type: 'json' }
import { activeLanguages } from '#assets/active_languages'
import { red } from 'tiny-chalk'

const args = process.argv.slice(2)
const langs = args.length > 0 ? args : activeLanguages

const sources = {
  server: serverEnStrings,
  client: clientEnStrings,
}

function findInterpolatedVariables (value) {
  const matches = value.match(/%{\w+}/g)
  if (matches) {
    return matches.sort((a, b) => a > b ? 1 : -1).join('|')
  } else {
    return ''
  }
}

let errorsCount = 0

async function checkInterpolationVariables (project, lang) {
  const source = sources[project]
  const path = `src/${project}/${lang}.json`
  const { default: strings } = await import(`../../${path}`, { with: { type: 'json' } })
  for (const [ key, sourceValue ] of Object.entries(source)) {
    const translatedValue = strings[key]
    if (translatedValue) {
      const sourceValuePart = sourceValue.split('||||')[0]
      const translatedValueParts = translatedValue.split('||||')
      for (const part of translatedValueParts) {
        const sourceInterpolatedVariables = findInterpolatedVariables(sourceValuePart)
        const translatedInterpolatedVariables = findInterpolatedVariables(part)
        if (sourceInterpolatedVariables !== translatedInterpolatedVariables && !exceptions[project]?.[lang]?.includes(key)) {
          console.error(red('interpolation variable mismatch'), { path, key, sourceValue, sourceValuePart, translatedValue, part, sourceInterpolatedVariables, translatedInterpolatedVariables })
          errorsCount++
        }
      }
    }
  }
}

const exceptions = {
  client: {
    de: [
      'loading_facets_may_take_a_while' // Litteral alternative to smart_count
    ]
  }
}

for (const lang of langs) {
  if (lang !== 'en') {
    await checkInterpolationVariables('server', lang)
    await checkInterpolationVariables('client', lang)
  }
}

if (errorsCount > 0) {
  process.exit(1)
} else {
  process.exit(0)
}
