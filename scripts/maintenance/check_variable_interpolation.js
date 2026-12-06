#!/usr/bin/env node

import serverEnStrings from '../../src/server/en.json' with { type: 'json' }
import clientEnStrings from '../../src/client/en.json' with { type: 'json' }
import { activeLanguages } from '#assets/active_languages'
import { red } from 'tiny-chalk'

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
        if (sourceInterpolatedVariables !== translatedInterpolatedVariables) {
          console.error(red('interpolation variable mismatch'), { path, key, sourceValue, sourceValuePart, translatedValue, part, sourceInterpolatedVariables, translatedInterpolatedVariables })
          errorsCount++
        }
      }
    }
  }
}

const args = process.argv.slice(2)
const langs = args.length > 0 ? args : activeLanguages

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
